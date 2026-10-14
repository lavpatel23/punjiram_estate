<?php

namespace Tests\Feature\Rera;

use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ReraImporter;
use App\Models\City;
use App\Models\DeveloperEntity;
use App\Models\Project;
use App\Models\ReraFinancial;
use App\Models\ReraPromoter;
use App\Models\ReraRegistration;
use App\Models\ReraUnit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** What one GujRERA import puts on the project, beyond the RERA tables. */
class ReraProjectSyncTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
    }

    private function payload(): array
    {
        return json_decode(file_get_contents(base_path('tests/Fixtures/rera/gujrera/shivalik-sharda-parkview-2.json')), true);
    }

    private function import(array $payload): ReraRegistration
    {
        return app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload)->registration->fresh();
    }

    public function test_rera_facts_reach_the_project(): void
    {
        $registration = $this->import($this->payload());
        $project = Project::findOrFail($registration->project_id);

        $this->assertSame(['apartment', 'shop'], $project->unit_types, 'RERA "Residential" / "Shop" until configurations exist');
        $this->assertNotNull($project->carpet_sqft_min);
        $this->assertSame('shela', $project->locality?->slug, 'locality matched from the portal address');
        $this->assertSame($registration->total_units, $project->total_units);
    }

    public function test_unit_agreements_loan_share_and_group_profile_are_kept(): void
    {
        $registration = $this->import($this->payload());

        $this->assertEquals(0.57, ReraFinancial::where('rera_registration_id', $registration->id)->value('loan_pct_of_cost'));
        $this->assertGreaterThan(0, ReraUnit::where('rera_registration_id', $registration->id)->whereNotNull('agreement_date')->count());
        $this->assertNotEmpty(ReraPromoter::findOrFail($registration->rera_promoter_id)->group_profile);
    }

    public function test_markdown_websites_from_the_scraper_are_read(): void
    {
        $payload = $this->payload();
        $payload['Promoters']['group']['websiteUrl'] = '[www.shivalikgroup.com](https://www.shivalikgroup.com)';
        $this->import($payload);

        $entity = DeveloperEntity::sole();
        $this->assertSame('https://www.shivalikgroup.com', $entity->website);
        $this->assertSame(['shivalikgroup.com'], $entity->signals()->where('signal', 'web_domain')->pluck('value')->all());
    }

    public function test_gandhinagar_projects_get_a_city_and_locality(): void
    {
        $payload = $this->payload();
        $payload['Project Summary']['district'] = 'Gandhinagar';
        $payload['Project Summary']['taluka'] = 'Kalol (G)';
        $payload['Project Profile']['projectAddress'] = 'Near Kudasan Cross Road, Gandhinagar, Gujarat, 382421';

        $registration = $this->import($payload);
        $project = Project::findOrFail($registration->project_id);

        $this->assertSame(City::where('slug', 'gandhinagar')->value('id'), $project->city_id);
        $this->assertSame('kudasan', $project->locality?->slug);
        $this->assertNotNull($registration->taluka_id, '"Kalol (G)" is the Kalol taluka');
    }

    public function test_a_reviewer_correction_is_not_overwritten_by_the_next_import(): void
    {
        $payload = $this->payload();
        $project = Project::findOrFail($this->import($payload)->project_id);
        $project->update(['address_line' => 'Corrected by reviewer', 'locality_id' => null]);

        $payload['Project Profile']['totalUnits'] = 520; // a real change on the portal
        $this->import($payload);

        $project->refresh();
        $this->assertSame('Corrected by reviewer', $project->address_line);
        $this->assertSame(520, $project->total_units);
        $this->assertNotNull($project->locality_id, 'empty fields are filled again');
    }
}
