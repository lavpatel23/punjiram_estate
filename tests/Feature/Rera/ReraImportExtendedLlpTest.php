<?php

namespace Tests\Feature\Rera;

use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ImportOutcome;
use App\Domain\Rera\ReraImporter;
use App\Models\DeveloperEntity;
use App\Models\Project;
use App\Models\ReraFinancial;
use App\Models\ReraRegistration;
use App\Models\ReviewQueue;
use App\Models\SourceSnapshot;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Shivalik Sharda Parkview 2: an LLP promoter, already extended, completed, with inventory and units. */
class ReraImportExtendedLlpTest extends TestCase
{
    use RefreshDatabase;

    private const FIXTURE = 'tests/Fixtures/rera/gujrera/shivalik-sharda-parkview-2.json';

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

    public function test_llp_promoters_become_llp_entities_with_a_normalized_llpin(): void
    {
        $this->import();

        $entity = DeveloperEntity::firstOrFail();
        $this->assertSame('llp', $entity->entity_kind->value);
        $this->assertSame('AAG-1818', $entity->llpin);
        $this->assertSame('Shivalik Jhanvi Infraspace LLP', $entity->legal_name);
        $this->assertDatabaseHas('person_roles', ['developer_entity_id' => $entity->id, 'role' => 'designated_partner']);
    }

    public function test_an_already_extended_project_keeps_the_original_date_empty_for_review(): void
    {
        $this->import();

        $reg = ReraRegistration::firstOrFail();
        $this->assertNull($reg->original_completion_date, 'the portal only shows the extended date');
        $this->assertSame('2024-04-30', $reg->revised_completion_date->toDateString());
        $this->assertSame(1, $reg->extension_count);

        $this->assertDatabaseHas('rera_applications', ['application_type' => 'extension', 'decision_date' => '2024-04-03', 'extended_until' => '2024-04-30']);
        $this->assertDatabaseHas('rera_applications', ['application_type' => 'registration', 'application_no' => $reg->registration_number]);
        $this->assertDatabaseHas('rera_applications', ['application_type' => 'alteration']);
        $this->assertDatabaseMissing('rera_applications', ['application_type' => 'other']);

        $notes = ReviewQueue::where('queue', 'rera_import')->firstOrFail()->meta['notes'];
        $this->assertStringContainsString('ORIGINAL completion date', implode(' ', $notes));
    }

    public function test_status_comes_from_bu_oc_not_from_the_portal_category(): void
    {
        $this->import();

        $reg = ReraRegistration::firstOrFail();
        $this->assertSame('New', $reg->status_on_portal, 'GujRERA category kept as-is');
        $this->assertSame('completed', $reg->normalized_status->value, 'every block has BU/OC');
        $this->assertSame('2023-11-10', $reg->actual_completion_date->toDateString());
        $this->assertSame('mixed_use', Project::firstOrFail()->project_type);
    }

    public function test_inventory_units_and_escrow_account_are_imported_safely(): void
    {
        $this->import();
        $reg = ReraRegistration::firstOrFail();

        $this->assertDatabaseCount('rera_inventory', 6);
        $this->assertDatabaseHas('rera_inventory', ['tower_name' => 'M+N', 'unit_type' => 'Residential', 'total_units' => 96, 'booked_units' => 67, 'available_units' => 29, 'as_of_date' => '2024-04-20']);
        $this->assertDatabaseCount('rera_units', 721);
        $this->assertDatabaseHas('rera_units', ['tower_name' => 'G+H+I+J+K+L', 'unit_no' => 'G-001', 'unit_type' => 'Shop', 'booking_status' => 'booked']);

        $financial = ReraFinancial::where('rera_registration_id', $reg->id)->firstOrFail();
        $this->assertSame('XXXXXXXX2222', $financial->designated_account_masked);
        $this->assertSame('000011112222', $financial->designated_account_encrypted, 'decrypted by the cast');
        $this->assertNotSame('000011112222', $financial->getRawOriginal('designated_account_encrypted'));
        $this->assertEquals(2687031746, $financial->estimated_project_cost);
        $this->assertStringNotContainsString('000011112222', json_encode(SourceSnapshot::firstOrFail()->payload));
    }

    public function test_more_noc_types_are_recorded(): void
    {
        $this->import();

        foreach (['forest_noc', 'railway_noc', 'asi_noc', 'gas_line_noc', 'high_tension_line_noc', 'airport_noc', 'environment_clearance'] as $type) {
            $this->assertDatabaseHas('rera_approvals_on_record', ['approval_type' => $type]);
        }
    }

    public function test_a_new_registration_number_after_extension_updates_the_same_registration(): void
    {
        $this->import();

        $payload = $this->payload();
        $payload['registrationNo'] = 'PR/GJ/AHMEDABAD/SANAND/AUDA/MAA05754/A1M/EX2/010525/300426';
        $payload['Project Summary']['projectEndDate'] = '30-04-2026';

        $result = $this->import($payload);

        $this->assertSame(ImportOutcome::Changed, $result->outcome);
        $this->assertDatabaseCount('rera_registrations', 1);
        $this->assertSame('PR/GJ/AHMEDABAD/SANAND/AUDA/MAA05754/A1M/EX2/010525/300426', ReraRegistration::firstOrFail()->registration_number);
        $this->assertDatabaseHas('rera_field_changes', ['field_name' => 'registration_number', 'is_significant' => true]);
        $this->assertDatabaseHas('rera_field_changes', ['field_name' => 'revised_completion_date', 'new_value' => '2026-04-30']);
    }

    public function test_reimport_is_a_no_op(): void
    {
        $this->import();

        $this->assertSame(ImportOutcome::Unchanged, $this->import()->outcome);
        $this->assertDatabaseCount('rera_inventory', 6);
        $this->assertDatabaseCount('rera_units', 721);
    }
}
