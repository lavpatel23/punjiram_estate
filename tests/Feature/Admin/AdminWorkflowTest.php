<?php

namespace Tests\Feature\Admin;

use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ReraImporter;
use App\Domain\Rera\ReraImportRunner;
use App\Models\AuditLog;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\DeveloperStat;
use App\Models\Locality;
use App\Models\Project;
use App\Models\ReraRegistration;
use App\Models\ReviewQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Stage 2 acceptance: an imported RERA project is reviewed, mapped to a brand, enriched,
 * verified and published by different staff roles — and every step is audited.
 */
class AdminWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private const FIXTURE = 'tests/Fixtures/rera/gujrera/shivalik-residences.json';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
        Storage::fake('public');
    }

    private function importFixture(): ReraRegistration
    {
        $payload = json_decode(file_get_contents(base_path(self::FIXTURE)), true);

        return app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload)->registration;
    }

    private function item(string $queue): ReviewQueue
    {
        return ReviewQueue::where('queue', $queue)->where('is_open', true)->firstOrFail();
    }

    public function test_imported_project_goes_from_review_to_published_across_roles(): void
    {
        $registration = $this->importFixture();
        $reraReviewer = $this->staff('rera_reviewer');
        $content = $this->staff('content_reviewer');

        // 1. RERA reviewer approves the import after checking the official page.
        $this->actingAs($reraReviewer)->post(route('admin.review.approve', $this->item('rera_import')), ['comment' => 'Matches GujRERA page'])
            ->assertRedirect(route('admin.review.index', ['queue' => 'rera_import']));
        $this->assertSame('approved', $registration->fresh()->review_state->value);
        $this->assertSame('verified', $registration->fresh()->verification_status->value);

        // 2. RERA reviewer links the legal entity to a new brand.
        $entity = DeveloperEntity::firstOrFail();
        $this->actingAs($reraReviewer)->post(route('admin.entities.brand', $entity), ['new_brand_name' => 'Shivalik Group'])->assertSessionHasNoErrors();
        $developer = Developer::where('brand_name', 'Shivalik Group')->firstOrFail();
        $project = Project::firstOrFail();
        $this->assertSame($developer->id, $entity->fresh()->developer_id);
        $this->assertSame($developer->id, $project->developer_id, 'projects follow their entity to the brand');
        $this->assertFalse(ReviewQueue::where('queue', 'entity_match')->where('is_open', true)->exists());

        // 3. Content reviewer can't publish yet — the blockers say why.
        $this->actingAs($content)->post(route('admin.developers.publish', $developer))->assertSessionHasErrors('publish');

        // 4. Content reviewer enriches the developer and verifies identity.
        $this->actingAs($content)->put(route('admin.developers.update', $developer), [
            'brand_name' => 'Shivalik Group', 'slug' => 'shivalik-group',
            'short_description' => 'Ahmedabad developer of residential and commercial projects.',
        ])->assertSessionHasNoErrors();
        $this->actingAs($content)->post(route('admin.developers.checks.update', [$developer, 'developer_identity']), [
            'status' => 'verified', 'notes' => 'CIN and RERA promoter details match.', 'source_url' => 'https://gujrera.gujarat.gov.in/',
        ])->assertSessionHasNoErrors();
        $this->actingAs($content)->post(route('admin.developers.publish', $developer))->assertSessionHasNoErrors();
        $this->assertSame('published', $developer->fresh()->publish_state->value);

        // 5. Content reviewer enriches the project: locality, a configuration and an image.
        $locality = Locality::where('slug', 'science-city')->firstOrFail();
        $this->actingAs($content)->put(route('admin.projects.update', $project), [
            'name' => 'Shivalik Residences', 'slug' => 'shivalik-residences', 'project_type' => 'residential',
            'status' => 'ongoing', 'locality_id' => $locality->id,
        ])->assertSessionHasNoErrors();
        $this->actingAs($content)->post(route('admin.projects.configurations.store', $project), [
            'unit_type' => 'apartment', 'bhk' => 4, 'label' => '4 BHK Apartment', 'carpet_sqft_min' => 2560,
            'price_on_request' => false, 'price_min' => 25000000, 'price_max' => 32000000, 'source_kind' => 'developer_document',
        ])->assertSessionHasNoErrors();
        $this->assertSame([4], array_map('intval', $project->fresh()->bhk_options), 'search fields synced');
        $this->assertEquals(25000000, $project->fresh()->price_min);

        $this->actingAs($content)->post(route('admin.projects.media.store', $project), [
            'files' => [UploadedFile::fake()->image('exterior.jpg', 1200, 800)],
            'collection' => 'gallery', 'source_kind' => 'developer_document',
        ])->assertSessionHasNoErrors();

        // 6. Publish the project; the track record now counts it.
        $this->actingAs($content)->post(route('admin.projects.publish', $project))->assertSessionHasNoErrors();
        $this->assertSame('published', $project->fresh()->publish_state->value);
        $this->assertSame(1, DeveloperStat::findOrFail($developer->id)->total_projects);

        // 7. Every step is in the audit log, with the person who did it.
        foreach (['review_approve', 'mapped_to_brand', 'verified', 'published'] as $action) {
            $this->assertTrue(AuditLog::where('action', $action)->whereNotNull('actor_user_id')->exists(), "audit: {$action}");
        }
        $this->assertTrue(AuditLog::where('action', 'published')->where('auditable_type', 'project')->where('actor_user_id', $content->id)->exists());
    }

    public function test_hand_corrections_of_rera_facts_survive_imports_until_unlocked(): void
    {
        $registration = $this->importFixture();
        $project = Project::findOrFail($registration->project_id);
        $content = $this->staff('content_reviewer');

        $this->actingAs($content)->put(route('admin.projects.update', $project), [
            'name' => $project->name, 'slug' => $project->slug, 'project_type' => $project->project_type,
            'status' => $project->status->value, 'total_towers' => 3, 'latitude' => 23.05, 'longitude' => 72.51,
        ])->assertSessionHasNoErrors();
        $this->assertEqualsCanonicalizing(['total_towers', 'latitude', 'longitude'], $project->fresh()->locked_fields);

        // The portal changes the tower count: the corrected value stays, untouched fields follow RERA.
        $payload = json_decode(file_get_contents(base_path(self::FIXTURE)), true);
        $payload['Project Profile']['totalTowersBlocks'] = 5;
        $payload['Project Profile']['totalUnits'] = 64;
        app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload);
        $this->assertSame(3, $project->fresh()->total_towers);
        $this->assertSame(64, $project->fresh()->total_units);

        $this->actingAs($content)->post(route('admin.projects.unlock', [$project, 'total_towers']))->assertSessionHas('success');
        $this->assertSame(5, $project->fresh()->total_towers);
        $this->assertSame(['latitude', 'longitude'], array_values($project->fresh()->locked_fields));
    }

    public function test_whoever_started_an_import_cannot_approve_it(): void
    {
        $reviewer = $this->staff('rera_reviewer');
        app(ReraImportRunner::class)->run('gujrera', [base_path(self::FIXTURE)], 'single', $reviewer->id);

        $item = $this->item('rera_import');

        $this->actingAs($reviewer)->get(route('admin.review.show', $item))->assertInertia(fn ($page) => $page->where('blockedReason', fn ($r) => str_contains((string) $r, 'another reviewer')));
        $this->actingAs($reviewer)->post(route('admin.review.approve', $item))->assertForbidden();

        $this->actingAs($this->staff('rera_reviewer'))->post(route('admin.review.approve', $item))->assertRedirect();
        $this->assertSame('approved', $item->fresh()->status);
    }

    public function test_rejecting_needs_a_reason(): void
    {
        $this->importFixture();
        $reviewer = $this->staff('rera_reviewer');
        $item = $this->item('rera_import');

        $this->actingAs($reviewer)->post(route('admin.review.reject', $item), ['reason' => ''])->assertSessionHasErrors('reason');
        $this->assertTrue($item->fresh()->is_open);

        $this->actingAs($reviewer)->post(route('admin.review.reject', $item), ['reason' => 'Registration number does not match the certificate.'])->assertRedirect();
        $this->assertSame('rejected', $item->fresh()->status);
        $this->assertSame('rejected', ReraRegistration::firstOrFail()->review_state->value);
        $this->assertDatabaseHas('review_actions', ['review_queue_id' => $item->id, 'action' => 'reject']);
    }

    public function test_entity_items_cannot_be_approved_before_a_brand_is_linked(): void
    {
        $this->importFixture();

        $this->actingAs($this->staff('rera_reviewer'))->post(route('admin.review.approve', $this->item('entity_match')))->assertSessionHasErrors('decision');
    }

    public function test_roles_only_see_their_own_work(): void
    {
        $this->importFixture();
        $leads = $this->staff('lead_manager');
        $docs = $this->staff('document_reviewer');

        $this->actingAs($leads)->get(route('admin.developers.index'))->assertForbidden();
        $this->actingAs($leads)->get(route('admin.projects.index'))->assertForbidden();
        $this->actingAs($leads)->get(route('admin.imports.index'))->assertForbidden();
        $this->actingAs($docs)->get(route('admin.review.show', $this->item('rera_import')))->assertForbidden();
        $this->actingAs($docs)->post(route('admin.review.approve', $this->item('rera_import')))->assertForbidden();
        $this->actingAs($this->staff('content_reviewer'))->get(route('admin.staff.index'))->assertForbidden();
        $this->actingAs($this->staff('content_reviewer'))->get(route('admin.audit.index'))->assertForbidden();
    }

    public function test_unpublishing_a_developer_hides_its_projects(): void
    {
        $this->importFixture();
        $developer = Developer::create(['slug' => 'shivalik-group', 'brand_name' => 'Shivalik Group', 'publish_state' => 'published']);
        Project::query()->update(['developer_id' => $developer->id, 'publish_state' => 'published']);

        $this->actingAs($this->staff('content_reviewer'))->post(route('admin.developers.unpublish', $developer))->assertRedirect();

        $this->assertSame('unpublished', $developer->fresh()->publish_state->value);
        $this->assertSame('unpublished', Project::firstOrFail()->publish_state->value);
    }

    public function test_accepting_rera_changes_updates_the_project_status(): void
    {
        $this->importFixture();
        $payload = json_decode(file_get_contents(base_path(self::FIXTURE)), true);
        foreach ($payload['Progress & RERA Actions']['peCompliance']['buildingUsePermissionDetails'] as $i => $_) {
            $payload['Progress & RERA Actions']['peCompliance']['buildingUsePermissionDetails'][$i]['receivedOn'] = '2020-09-15';
        }
        app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload);

        $this->actingAs($this->staff('rera_reviewer'))->post(route('admin.review.approve', $this->item('rera_change')))->assertRedirect();

        $this->assertSame('completed', Project::firstOrFail()->status->value);
        $this->assertDatabaseMissing('rera_field_changes', ['acknowledged_at' => null]);
    }

    public function test_project_images_reject_tiny_files_and_never_accept_rera_as_source(): void
    {
        $this->importFixture();
        $project = Project::firstOrFail();
        $content = $this->staff('content_reviewer');

        $this->actingAs($content)->post(route('admin.projects.media.store', $project), [
            'files' => [UploadedFile::fake()->image('tiny.jpg', 100, 100)], 'collection' => 'gallery', 'source_kind' => 'developer_document',
        ])->assertSessionHasErrors('files.0');

        $this->actingAs($content)->post(route('admin.projects.media.store', $project), [
            'files' => [UploadedFile::fake()->image('ok.jpg', 1200, 800)], 'collection' => 'gallery', 'source_kind' => 'rera_portal',
        ])->assertSessionHasErrors('source_kind');
    }

    public function test_staff_cannot_remove_their_own_super_admin_access(): void
    {
        $admin = $this->staff('super_admin');

        $this->actingAs($admin)->put(route('admin.staff.update', $admin), ['role' => 'content_reviewer', 'status' => 'active'])->assertSessionHasErrors('role');
        $this->assertTrue($admin->fresh()->hasRole('super_admin'));
    }

    public function test_reviewer_records_the_original_date_once_for_an_already_extended_project(): void
    {
        $payload = json_decode(file_get_contents(base_path('tests/Fixtures/rera/gujrera/shivalik-sharda-parkview-2.json')), true);
        $registration = app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload)->registration;
        $reviewer = $this->staff('rera_reviewer');
        $url = route('admin.registrations.original-completion', $registration);

        $this->actingAs($reviewer)->post($url, ['original_completion_date' => '2025-01-01', 'evidence' => 'certificate'])
            ->assertSessionHasErrors('original_completion_date'); // after the revised date

        $this->actingAs($reviewer)->post($url, ['original_completion_date' => '2023-06-30', 'evidence' => 'GujRERA certificate 19 Jul 2019'])
            ->assertSessionHasNoErrors();
        $this->assertSame('2023-06-30', $registration->fresh()->original_completion_date->toDateString());

        $this->actingAs($reviewer)->post($url, ['original_completion_date' => '2022-01-01', 'evidence' => 'second try'])
            ->assertSessionHasErrors('original_completion_date');
        $this->assertSame('2023-06-30', $registration->fresh()->original_completion_date->toDateString(), 'never overwritten');
        $this->assertTrue(AuditLog::where('action', 'original_completion_set')->exists());

        $this->actingAs($this->staff('content_reviewer'))->post($url, [])->assertForbidden();
    }
}
