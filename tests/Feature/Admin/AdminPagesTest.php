<?php

namespace Tests\Feature\Admin;

use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ReraImporter;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\Project;
use App\Models\ReviewQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Every admin screen renders for a super admin with real imported data. */
class AdminPagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();

        foreach (['shivalik-residences', 'shivalik-sharda-parkview-2'] as $fixture) {
            $payload = json_decode(file_get_contents(base_path("tests/Fixtures/rera/gujrera/{$fixture}.json")), true);
            app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload);
        }

        $this->actingAs($this->staff('super_admin'));
    }

    public function test_list_pages_render(): void
    {
        $pages = [
            'admin.dashboard' => 'admin/dashboard',
            'admin.review.index' => 'admin/review/index',
            'admin.developers.index' => 'admin/developers/index',
            'admin.projects.index' => 'admin/projects/index',
            'admin.imports.index' => 'admin/imports/index',
            'admin.rera-changes.index' => 'admin/rera-changes/index',
            'admin.staff.index' => 'admin/staff/index',
            'admin.audit.index' => 'admin/audit/index',
            'admin.categories.index' => 'admin/categories/index',
            'admin.public-records.index' => 'admin/public-records/index',
            'admin.legal-cases.index' => 'admin/legal-cases/index',
        ];

        foreach ($pages as $route => $component) {
            $this->get(route($route))->assertOk()->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_review_items_render_for_registrations_and_entities(): void
    {
        $this->get(route('admin.review.show', ReviewQueue::where('queue', 'rera_import')->firstOrFail()))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('admin/review/show')->where('subject.type', 'rera_registration')->has('subject.facts'));

        $this->get(route('admin.review.show', ReviewQueue::where('queue', 'entity_match')->firstOrFail()))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('subject.type', 'developer_entity')->has('subject.people'));
    }

    public function test_editors_render(): void
    {
        $developer = Developer::create(['slug' => 'shivalik-group', 'brand_name' => 'Shivalik Group']);
        DeveloperEntity::query()->update(['developer_id' => $developer->id]);

        $this->get(route('admin.developers.edit', $developer))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('admin/developers/edit')->has('checks', 8)->has('entities', 2)->has('blockers'));

        $this->get(route('admin.projects.edit', Project::firstOrFail()))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('admin/projects/edit')->has('rera.facts')->has('rera.sections')->has('project.reraValues')->has('amenities')->has('blockers'));
    }

    public function test_review_queue_filters_by_queue(): void
    {
        $this->get(route('admin.review.index', ['queue' => 'entity_match']))
            ->assertInertia(fn (Assert $page) => $page->where('queue', 'entity_match')->has('items.data', 2));
    }
}
