<?php

namespace Tests\Feature\Database;

use App\Enums\SourceKind;
use App\Models\Amenity;
use App\Models\Document;
use App\Models\DocumentType;
use App\Models\FieldProvenance;
use App\Models\ReviewQueue;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_reference_data_seeds_and_is_idempotent(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $this->seed(ReferenceDataSeeder::class);

        $this->assertDatabaseCount('amenities', count(ReferenceDataSeeder::AMENITIES));
        $this->assertDatabaseCount('localities', count(ReferenceDataSeeder::LOCALITIES) + count(ReferenceDataSeeder::GANDHINAGAR_LOCALITIES));
        $this->assertDatabaseHas('rera_authorities', ['short_name' => 'GujRERA']);
        $this->assertSame('swimming-pool', Amenity::where('portal_label', 'Pool')->value('slug'));
    }

    public function test_documents_from_the_rera_portal_are_rejected_by_the_database(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $type = DocumentType::where('code', 'brochure')->firstOrFail();

        $base = ['documentable_type' => 'project', 'documentable_id' => 1, 'document_type_id' => $type->id, 'title' => 'Brochure', 'path' => 'docs/a.pdf'];

        Document::create([...$base, 'source_kind' => SourceKind::DeveloperDocument]);
        $this->assertDatabaseCount('documents', 1);

        $this->expectException(QueryException::class);
        Document::create([...$base, 'source_kind' => SourceKind::ReraPortal]);
    }

    public function test_only_one_current_provenance_row_per_field(): void
    {
        $row = ['subject_type' => 'project', 'subject_id' => 1, 'field_name' => 'name', 'source_kind' => 'admin_entry', 'verification_status' => 'verified'];

        FieldProvenance::create($row);
        FieldProvenance::create([...$row, 'is_current' => null]);
        FieldProvenance::create([...$row, 'is_current' => null]);

        $this->expectException(QueryException::class);
        FieldProvenance::create($row);
    }

    public function test_a_record_can_have_only_one_open_review_item_per_queue(): void
    {
        $item = ['queue' => 'rera_import', 'reviewable_type' => 'project', 'reviewable_id' => 5];

        $first = ReviewQueue::create($item);
        $first->update(['status' => 'approved', 'is_open' => null]);
        ReviewQueue::create($item);

        $this->expectException(QueryException::class);
        ReviewQueue::create($item);
    }

    public function test_enum_columns_reject_unknown_values(): void
    {
        $this->expectException(QueryException::class);

        FieldProvenance::query()->insert([
            'subject_type' => 'project', 'subject_id' => 2, 'field_name' => 'x',
            'source_kind' => 'admin_entry', 'verification_status' => 'great',
        ]);
    }
}
