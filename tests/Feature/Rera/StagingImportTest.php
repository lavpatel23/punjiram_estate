<?php

namespace Tests\Feature\Rera;

use App\Console\Commands\ReraImportStagingCommand;
use App\Domain\Developers\BrandSuggester;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\GujreraProject;
use App\Models\ReraRegistration;
use App\Models\SourceSnapshot;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Arr;
use Tests\TestCase;

/** Scraper dump → gujrera_projects → rera:import-staging, and grouping SPVs of one builder into a brand. */
class StagingImportTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
    }

    /** A copy of the Shivalik Residences fixture registered by another promoter (one SPV per project). */
    private function spv(int $projectId, int $promoterId, string $promoterName, array $promoter = []): array
    {
        $payload = json_decode(file_get_contents(base_path('tests/Fixtures/rera/gujrera/shivalik-residences.json')), true);
        $payload['projectId'] = $projectId;
        $payload['projectName'] = "Project {$projectId}";
        $payload['registrationNo'] = "PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA{$projectId}/010120";
        $payload['Project Summary']['gujreraRegNo'] = $payload['registrationNo'];
        $payload['Project Summary']['projectName'] = $payload['projectName'];
        $payload['Project Profile']['website'] = null;

        $payload['Promoters'] = array_replace($payload['Promoters'], [
            'promoterId' => $promoterId,
            'promoterName' => $promoterName,
            'promoterType' => 'LIMITED LIABILITY PARTNERSHIP FIRM',
            'companyRegistrationNumber' => null,
            'panNo' => null,
            'email' => null,
            'mobile' => null,
            'address' => null,
            'group' => [],
            'associates' => [],
            'authorizedSignatories' => [],
        ], $promoter);

        return $payload;
    }

    private function stage(array $payload): GujreraProject
    {
        return GujreraProject::create([
            'project_id' => $payload['projectId'],
            'project_name' => $payload['projectName'],
            'registration_no' => $payload['registrationNo'],
            'district' => 'Ahmedabad',
            'promoter_name' => $payload['Promoters']['promoterName'],
            'promoter_id' => $payload['Promoters']['promoterId'],
            'scrapped_data' => $payload,
        ]);
    }

    public function test_staged_rows_are_imported_once_and_again_only_when_changed(): void
    {
        $row = $this->stage($this->spv(9001, 501, 'Alpha Homes LLP') + ['_raw' => ['panNo' => 'ABCDE1234F', 'downloadUrl' => 'https://x/y']]);
        $this->stage($this->spv(9002, 502, 'Beta Homes LLP'));

        $this->artisan('rera:import-staging')->expectsOutputToContain('2 new')->assertSuccessful();

        $this->assertSame(2, ReraRegistration::count());
        $this->assertNotNull($row->fresh()->imported_hash);
        $this->assertFalse(SourceSnapshot::query()->get()->contains(fn ($s) => array_key_exists('_raw', $s->payload)), 'scraper _raw responses are never stored');

        $this->artisan('rera:import-staging')->expectsOutputToContain('0 row(s) to import')->assertSuccessful();

        // The scraper refreshed one project: only that row is imported again.
        $data = $row->scrapped_data;
        $data['Project Profile']['totalUnits'] = 80;
        $row->update(['scrapped_data' => $data]);

        $this->artisan('rera:import-staging')->expectsOutputToContain('1 changed')->assertSuccessful();
    }

    public function test_a_failing_row_is_recorded_and_retried(): void
    {
        $bad = GujreraProject::create(['project_id' => 9100, 'scrapped_data' => ['projectId' => 9100, 'registrationNo' => 'PR/GJ/X/1', 'Project Summary' => 'broken']]);

        $this->artisan('rera:import-staging')->assertFailed();

        $this->assertNull($bad->fresh()->imported_hash);
        $this->assertNotNull($bad->fresh()->import_error);
        $this->artisan('rera:import-staging --dry-run')->expectsOutputToContain('1 row(s) to import');
    }

    public function test_applications_without_a_registration_number_are_skipped(): void
    {
        $unregistered = $this->spv(9150, 550, 'Abc LLP');
        $unregistered['registrationNo'] = '';
        $unregistered['Project Summary']['gujreraRegNo'] = null;
        $row = $this->stage($unregistered);
        $this->stage($this->spv(9151, 551, 'Real Homes LLP'));

        $this->artisan('rera:import-staging')
            ->expectsOutputToContain('1 row(s) skipped')
            ->expectsOutputToContain('1 new, 0 changed, 0 failed of 1')
            ->assertSuccessful();

        $this->assertSame(1, ReraRegistration::count());
        $this->assertNotNull($row->fresh()->imported_hash, 'not retried until the portal data changes');
        $this->artisan('rera:import-staging')->expectsOutputToContain('0 row(s) to import');
        $this->artisan('rera:import-staging --all')->expectsOutputToContain('1 row(s) to import')->assertSuccessful();
        $this->assertSame(ReraImportStagingCommand::SKIPPED_UNREGISTERED, $row->fresh()->import_error);
    }

    public function test_the_same_pan_or_spaced_llpin_resolves_to_one_legal_entity(): void
    {
        $this->stage($this->spv(9201, 601, 'Gamma Realty LLP', ['panNo' => 'AAAFG1234K']));
        $this->stage($this->spv(9202, 602, 'GAMMA REALTY L.L.P.', ['panNo' => 'AAAFG1234K'])); // re-registered promoter id, new spelling
        $this->stage($this->spv(9203, 603, 'Delta LLP', ['companyRegistrationNumber' => 'AAM 9173']));
        $this->stage($this->spv(9204, 604, 'Delta Infra LLP', ['companyRegistrationNumber' => 'AAM-9173']));

        $this->artisan('rera:import-staging')->assertSuccessful();

        $this->assertSame(2, DeveloperEntity::count());
        $this->assertSame('AAM-9173', DeveloperEntity::whereNotNull('llpin')->value('llpin'));
        $this->assertArrayNotHasKey('pan_hash', DeveloperEntity::first()->toArray());
    }

    public function test_spvs_of_one_builder_are_suggested_as_one_brand(): void
    {
        $group = ['websiteUrl' => 'https://www.shivalikgroup.com/', 'developerGroupName' => 'TARAL S SHAH'];
        $taral = [['name' => 'TARAL SATISHKUMAR SHAH']];

        $this->stage($this->spv(9301, 701, 'Shivalik Square LLP', ['group' => $group, 'email' => 'rera@shivalikprojects.com']));
        $this->stage($this->spv(9302, 702, 'Shivalik Satyamev', ['email' => 'info@shivalikprojects.com', 'associates' => [['name' => 'Taral Shah']]]));
        $this->stage($this->spv(9303, 703, 'Shivalik Enclave LLP', ['group' => $group, 'associates' => $taral]));
        // Shares only a free-mail domain and a common first word: not the same builder.
        $this->stage($this->spv(9304, 704, 'Shivalik Buildcon', ['email' => 'shivalikbuildcon@gmail.com']));
        $this->stage($this->spv(9305, 705, 'Other Homes', ['email' => 'owner@gmail.com']));

        $this->artisan('rera:import-staging')->expectsOutputToContain('1 group(s) of promoters')->assertSuccessful();

        $cluster = app(BrandSuggester::class)->clusters()->sole();
        $this->assertEqualsCanonicalizing(['Shivalik Square LLP', 'Shivalik Satyamev', 'Shivalik Enclave LLP'], Arr::pluck($cluster['members'], 'legalName'));
        $this->assertSame('Shivalik', $cluster['suggestedName']);
        $this->assertContains('shivalikgroup.com', Arr::pluck($cluster['reasons'], 'value'));

        // One step links the whole group; the review items close and later imports suggest the brand.
        $admin = $this->staff('rera_reviewer');
        $this->actingAs($admin)->get(route('admin.brand-suggestions.index'))->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/brand-suggestions/index')->has('clusters.data', 1));

        $this->actingAs($admin)->post(route('admin.brand-suggestions.store'), [
            'entity_ids' => Arr::pluck($cluster['members'], 'id'),
            'new_brand_name' => 'Shivalik Group',
        ])->assertRedirect()->assertSessionHas('success');

        $brand = Developer::where('brand_name', 'Shivalik Group')->sole();
        $this->assertSame(3, DeveloperEntity::where('developer_id', $brand->id)->count());
        $this->assertTrue(app(BrandSuggester::class)->clusters()->isEmpty());

        $this->stage($this->spv(9306, 706, 'Shivalik Bodakdev Project LLP', ['group' => $group]));
        $this->artisan('rera:import-staging')->assertSuccessful();

        $new = DeveloperEntity::where('legal_name', 'Shivalik Bodakdev Project LLP')->sole();
        $this->assertSame($brand->id, app(BrandSuggester::class)->brandsFor($new)->first()['id']);
    }

    public function test_brand_suggestions_need_permission(): void
    {
        $this->actingAs($this->staff('lead_manager'))->get(route('admin.brand-suggestions.index'))->assertForbidden();
    }
}
