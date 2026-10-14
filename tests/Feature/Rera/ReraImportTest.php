<?php

namespace Tests\Feature\Rera;

use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ImportOutcome;
use App\Domain\Rera\ReraImporter;
use App\Domain\Rera\ReraImportRunner;
use App\Models\DeveloperEntity;
use App\Models\Person;
use App\Models\PersonRole;
use App\Models\Project;
use App\Models\ReraApprovalOnRecord;
use App\Models\ReraComplaint;
use App\Models\ReraFieldChange;
use App\Models\ReraPromoter;
use App\Models\ReraQuarterlyReport;
use App\Models\ReraRegistration;
use App\Models\ReviewQueue;
use App\Models\SourceSnapshot;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReraImportTest extends TestCase
{
    use RefreshDatabase;

    private const FIXTURE = 'tests/Fixtures/rera/gujrera/shivalik-residences.json';

    private const REG_NO = 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA00645/091117';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
    }

    private function payload(): array
    {
        return json_decode(file_get_contents(base_path(self::FIXTURE)), true);
    }

    private function import(?array $payload = null)
    {
        return app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload ?? $this->payload());
    }

    public function test_it_imports_the_registration(): void
    {
        $result = $this->import();

        $this->assertSame(ImportOutcome::Created, $result->outcome);

        $reg = ReraRegistration::where('registration_number', self::REG_NO)->firstOrFail();
        $this->assertSame('573', $reg->portal_project_ref);
        $this->assertSame('2017-11-09', $reg->registration_date->toDateString());
        $this->assertSame('2015-01-16', $reg->proposed_start_date->toDateString());
        $this->assertSame('2018-10-30', $reg->original_completion_date->toDateString());
        $this->assertNull($reg->revised_completion_date);
        $this->assertSame('ongoing', $reg->normalized_status->value);
        $this->assertNull($reg->total_units, 'portal shows 0 units = not published');
        $this->assertSame(2, $reg->total_buildings);
        $this->assertEquals(5622, $reg->land_area_sqm);
        $this->assertSame('4 and 5 BHK', $reg->configuration_text);
        $this->assertSame([4, 2, 0], [$reg->qpr_required_count, $reg->qpr_complied_count, $reg->qpr_defaulted_count]);
        $this->assertFalse($reg->pe_compliance_verified);
        $this->assertFalse($reg->is_affordable_housing);
        $this->assertCount(12, $reg->boundary_geojson);
        $this->assertSame('380004', $reg->pincode);
        $this->assertNotNull($reg->district_id);
        $this->assertNotNull($reg->taluka_id);
        $this->assertSame('source_available', $reg->verification_status->value);
    }

    public function test_it_links_the_promoter_to_a_legal_entity_and_asks_for_a_brand(): void
    {
        $this->import();

        $promoter = ReraPromoter::firstOrFail();
        $this->assertSame('18748', $promoter->portal_promoter_ref);
        $this->assertSame('REGISTERED', $promoter->status_on_portal);

        $entity = DeveloperEntity::findOrFail($promoter->developer_entity_id);
        $this->assertSame('U45201GJ2004PTC045025', $entity->cin);
        $this->assertSame('private_limited', $entity->entity_kind->value);
        $this->assertSame('Shivalik Developers Private Limited', $entity->legal_name);
        $this->assertSame('shivalik developers', $entity->normalized_name);
        $this->assertSame('AAACZ0000Z', $entity->pan_encrypted, 'decrypted by the cast');
        $this->assertSame('AAA*****0Z', $entity->pan_masked);
        $this->assertNotSame('AAACZ0000Z', $entity->getRawOriginal('pan_encrypted'), 'stored encrypted');
        $this->assertNull($entity->developer_id);

        $this->assertDatabaseHas('review_queue', ['queue' => 'entity_match', 'reviewable_type' => 'developer_entity', 'reviewable_id' => $entity->id, 'is_open' => true]);
    }

    public function test_it_records_people_by_name_and_role_only(): void
    {
        $this->import();

        $this->assertSame(['Chitrak Satishbhai Shah', 'Taral Satishkumar Shah'], Person::orderBy('full_name')->pluck('full_name')->all());
        $this->assertSame(3, PersonRole::count()); // Taral: director + authorized signatory, Chitrak: director
        $this->assertSame(['authorized_signatory', 'director', 'director'], PersonRole::orderBy('role')->pluck('role')->all());
    }

    public function test_it_imports_progress_compliance_blocks_and_approvals(): void
    {
        $this->import();
        $reg = ReraRegistration::firstOrFail();

        $qpr = ReraQuarterlyReport::orderBy('quarter')->get();
        $this->assertSame([['2018-19', 1, '95.29'], ['2018-19', 3, '99.94']], $qpr->map(fn ($q) => [$q->fiscal_year, $q->quarter, $q->construction_progress_pct])->all());
        $this->assertSame('2018-04-01', $qpr[0]->period_start->toDateString());

        $this->assertDatabaseCount('rera_annual_compliance', 2);
        $this->assertDatabaseHas('rera_annual_compliance', ['fiscal_year' => '2017-18', 'status' => 'exempt']);

        $this->assertDatabaseHas('rera_blocks', ['rera_registration_id' => $reg->id, 'block_name' => 'B', 'progress_pct' => 99.85, 'progress_as_of' => '2019-06-20', 'bu_oc_received_on' => null]);

        $this->assertDatabaseHas('rera_applications', ['application_type' => 'registration', 'status' => 'approved', 'applied_on' => '2017-07-28', 'decision_date' => '2017-11-09']);

        $complaint = ReraComplaint::firstOrFail();
        $this->assertSame('GJ/CMP/NCQR/Ahmedabad/190330/0376', $complaint->complaint_no);
        $this->assertFalse($complaint->is_published, 'complaints wait for a neutral, admin-written summary');

        $approvals = ReraApprovalOnRecord::orderBy('approval_type')->orderBy('block_name')->get()->map(fn ($a) => $a->approval_type->value.($a->block_name ? ':'.$a->block_name : ''))->all();
        $this->assertSame([
            'airport_noc:A', 'airport_noc:B', 'approved_building_plan', 'approved_layout_plan', 'area_development_plan',
            'commencement_certificate', 'environment_clearance:A', 'environment_clearance:B', 'fire_opinion', 'na_order',
        ], $approvals);

        $this->assertDatabaseCount('rera_certificate_submissions', 3);
        $this->assertDatabaseHas('rera_certificate_submissions', ['application_type' => 'Q-1', 'has_architect_cert' => true, 'has_engineer_cert' => true, 'has_ca_cert' => false]);
        $this->assertDatabaseCount('rera_related_projects', 3);
    }

    public function test_it_creates_an_unpublished_draft_project(): void
    {
        $this->import();

        $project = Project::firstOrFail();
        $this->assertSame('Shivalik Residences', $project->name);
        $this->assertSame('shivalik-residences', $project->slug);
        $this->assertSame('draft', $project->publish_state->value);
        $this->assertSame('rera_import', $project->data_origin);
        $this->assertSame('residential', $project->project_type);
        $this->assertSame('ongoing', $project->status->value);
        $this->assertSame(2, $project->total_towers);
        $this->assertEqualsWithDelta(23.0562, (float) $project->latitude, 0.001);
        $this->assertSame('ahmedabad', $project->city()->value('slug'));

        $reg = ReraRegistration::firstOrFail();
        $this->assertSame($project->id, $reg->project_id);
        $this->assertTrue($reg->is_primary);

        $this->assertDatabaseCount('project_professionals', 3);
        $this->assertDatabaseHas('professionals', ['professional_type' => 'architect', 'registration_no' => 'AMCER0642170417R1']);
        $this->assertSame(8, $project->amenities()->count());
        $this->assertDatabaseHas('review_queue', ['queue' => 'rera_import', 'reviewable_type' => 'rera_registration', 'reviewable_id' => $reg->id]);
    }

    public function test_no_rera_files_or_personal_contact_data_are_stored(): void
    {
        $this->import();

        $payload = json_encode(SourceSnapshot::firstOrFail()->payload);

        $this->assertStringNotContainsString('downloadUrl', $payload);
        $this->assertStringNotContainsString('documentUid', $payload);
        $this->assertStringNotContainsString('vdms', $payload, 'no GujRERA file links anywhere');
        $this->assertStringNotContainsString('AAACZ0000Z', $payload, 'company PAN only lives encrypted on the entity');
        $this->assertStringNotContainsString('person0@example.test', $payload);
        $this->assertStringNotContainsString('9000000001', $payload);
        $this->assertDatabaseCount('documents', 0);
        $this->assertDatabaseCount('media', 0);
    }

    public function test_reimporting_the_same_payload_changes_nothing(): void
    {
        $this->import();
        $result = $this->import();

        $this->assertSame(ImportOutcome::Unchanged, $result->outcome);
        $this->assertDatabaseCount('source_snapshots', 1);
        $this->assertDatabaseCount('rera_field_changes', 0);
        $this->assertDatabaseCount('projects', 1);
        $this->assertDatabaseCount('people', 2);
    }

    public function test_a_revised_completion_date_is_logged_and_the_original_is_kept(): void
    {
        $this->import();

        $payload = $this->payload();
        $payload['Project Summary']['projectEndDate'] = '30-10-2020';
        $payload['Project Profile']['projectEndDate'] = '30-10-2020';
        // BU/OC received for every block → the project is completed.
        foreach ($payload['Progress & RERA Actions']['peCompliance']['buildingUsePermissionDetails'] as $i => $bu) {
            $payload['Progress & RERA Actions']['peCompliance']['buildingUsePermissionDetails'][$i]['receivedOn'] = '2020-09-15';
        }

        $result = $this->import($payload);

        $this->assertSame(ImportOutcome::Changed, $result->outcome);

        $reg = ReraRegistration::firstOrFail();
        $this->assertSame('2018-10-30', $reg->original_completion_date->toDateString(), 'original is never overwritten');
        $this->assertSame('2020-10-30', $reg->revised_completion_date->toDateString());
        $this->assertNotNull($reg->last_changed_at);

        $change = ReraFieldChange::where('field_name', 'revised_completion_date')->firstOrFail();
        $this->assertNull($change->old_value);
        $this->assertSame('2020-10-30', $change->new_value);
        $this->assertTrue($change->is_significant);
        $this->assertTrue(ReraFieldChange::where('field_name', 'normalized_status')->where('new_value', 'completed')->exists());
        $this->assertSame('2020-09-15', $reg->actual_completion_date->toDateString());

        $item = ReviewQueue::where('queue', 'rera_change')->firstOrFail();
        $this->assertContains('revised_completion_date', $item->meta['fields']);
        $this->assertDatabaseCount('source_snapshots', 2);
        $this->assertDatabaseCount('projects', 1);
    }

    public function test_a_second_project_of_the_same_company_reuses_the_legal_entity(): void
    {
        $this->import();

        $payload = $this->payload();
        $payload['registrationNo'] = 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA99999/010125';
        $payload['projectId'] = 99999;
        $payload['Project Summary']['projectName'] = 'Shivalik Example Two';
        $payload['Project Summary']['status'] = [];

        $this->import($payload);

        $this->assertDatabaseCount('developer_entities', 1);
        $this->assertDatabaseCount('rera_registrations', 2);
        $this->assertDatabaseCount('people', 2); // same people on the same entity are not duplicated
        $this->assertSame(1, ReviewQueue::where('queue', 'entity_match')->count());
    }

    public function test_the_runner_tracks_a_batch_and_survives_a_bad_file(): void
    {
        $dir = sys_get_temp_dir().'/rera-test-'.uniqid();
        mkdir($dir);
        copy(base_path(self::FIXTURE), $dir.'/a-shivalik.json');
        file_put_contents($dir.'/b-broken.json', '{not json');

        $this->artisan('rera:import', ['paths' => [$dir]])
            ->expectsOutputToContain('a-shivalik.json')
            ->expectsOutputToContain('b-broken.json')
            ->assertSuccessful();

        $this->assertDatabaseHas('scrape_runs', ['status' => 'partial', 'items_found' => 2, 'items_new' => 1, 'items_failed' => 1, 'run_type' => 'manual']);

        array_map('unlink', glob($dir.'/*'));
        rmdir($dir);
    }

    public function test_rejected_documents_cannot_sneak_in_via_the_runner(): void
    {
        $this->app->make(ReraImportRunner::class)->run('gujrera', [base_path(self::FIXTURE)]);

        $this->assertDatabaseCount('documents', 0);
        $this->assertSame(1, ReraRegistration::count());
    }
}
