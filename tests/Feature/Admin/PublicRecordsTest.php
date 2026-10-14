<?php

namespace Tests\Feature\Admin;

use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\Project;
use App\Models\PublicRecord;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Public records: admin-written summaries, linked to who they concern, published deliberately. */
class PublicRecordsTest extends TestCase
{
    use RefreshDatabase;

    private User $editor;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedPublishedDemo();
        $this->editor = $this->staff('content_reviewer');
    }

    private function record(array $attributes = []): PublicRecord
    {
        $this->actingAs($this->editor)->post(route('admin.public-records.store'), [
            'record_type' => 'news',
            'title' => 'Civic body clears drainage plan',
            'summary' => 'The municipal corporation approved the drainage plan covering the area around the project.',
            'source_name' => 'Ahmedabad Mirror',
            'source_url' => 'https://example.com/drainage-plan',
            'published_on' => '2026-09-01',
            'language' => 'en',
            ...$attributes,
        ])->assertSessionHasNoErrors();

        return PublicRecord::latest('id')->firstOrFail();
    }

    public function test_a_copied_article_is_refused_and_a_source_cannot_be_recorded_twice(): void
    {
        $this->actingAs($this->editor)->post(route('admin.public-records.store'), [
            'record_type' => 'news',
            'title' => 'Short one',
            'summary' => 'Too short',
            'source_name' => 'Somewhere',
            'source_url' => 'https://example.com/a',
            'language' => 'en',
        ])->assertSessionHasErrors('summary');

        $this->record();
        $this->actingAs($this->editor)->post(route('admin.public-records.store'), [
            'record_type' => 'news',
            'title' => 'Same source again',
            'summary' => 'A different summary of the very same source page, written in our own words.',
            'source_name' => 'Ahmedabad Mirror',
            'source_url' => 'https://example.com/drainage-plan',
            'language' => 'en',
        ])->assertSessionHasErrors('source_url');
    }

    public function test_a_record_cannot_be_published_before_it_is_linked_to_anyone(): void
    {
        $record = $this->record();

        $this->actingAs($this->editor)->post(route('admin.public-records.publish', $record), ['action' => 'publish'])
            ->assertSessionHas('error');
        $this->assertFalse($record->fresh()->is_published);
    }

    public function test_linked_and_published_record_appears_on_the_project_page(): void
    {
        $project = Project::whereNotNull('published_at')->firstOrFail();
        $record = $this->record();

        $this->actingAs($this->editor)->post(route('admin.public-records.links.store', $record), [
            'linkable_type' => 'project', 'linkable_id' => $project->id, 'relevance' => 'primary',
        ])->assertSessionHasNoErrors();

        $this->actingAs($this->editor)->post(route('admin.public-records.publish', $record), ['action' => 'publish'])
            ->assertSessionHas('success');

        auth()->logout();
        $this->get(route('projects.show', $project->slug))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('records.public.0.title', 'Civic body clears drainage plan')
                ->where('records.public.0.source', 'Ahmedabad Mirror'));

        $this->assertDatabaseHas('audit_logs', ['action' => 'published', 'auditable_type' => 'public_record', 'auditable_id' => $record->id]);
    }

    public function test_unpublishing_takes_it_off_the_public_page_again(): void
    {
        $project = Project::whereNotNull('published_at')->firstOrFail();
        $record = $this->record();

        $this->actingAs($this->editor)->post(route('admin.public-records.links.store', $record), [
            'linkable_type' => 'project', 'linkable_id' => $project->id, 'relevance' => 'primary',
        ]);
        $this->actingAs($this->editor)->post(route('admin.public-records.publish', $record), ['action' => 'publish']);
        $this->actingAs($this->editor)->post(route('admin.public-records.publish', $record), ['action' => 'unpublish']);

        auth()->logout();
        $this->get(route('projects.show', $project->slug))->assertInertia(fn (Assert $page) => $page->where('records.public', []));
    }

    public function test_rejecting_keeps_the_record_with_its_reason(): void
    {
        $record = $this->record();

        $this->actingAs($this->editor)->post(route('admin.public-records.publish', $record), [
            'action' => 'reject', 'reason' => 'The report is about a different Shivalik.',
        ])->assertSessionHas('success');

        $record->refresh();
        $this->assertSame('rejected', $record->review_state->value);
        $this->assertSame('The report is about a different Shivalik.', $record->rejection_reason);
        $this->assertFalse($record->is_published);
    }

    public function test_links_can_be_searched_and_removed(): void
    {
        $record = $this->record();
        $developer = Developer::firstOrFail();

        $this->actingAs($this->editor)->get(route('admin.public-records.index', ['target_type' => 'developer', 'target_q' => 'shiva']))
            ->assertInertia(fn (Assert $page) => $page->where('targets.0.label', $developer->brand_name)->where('targets.0.type', 'developer'));

        $this->actingAs($this->editor)->post(route('admin.public-records.links.store', $record), [
            'linkable_type' => 'developer', 'linkable_id' => $developer->id, 'relevance' => 'mentioned',
        ]);
        $link = $record->links()->firstOrFail();

        $this->actingAs($this->editor)->get(route('admin.public-records.index'))
            ->assertInertia(fn (Assert $page) => $page->where('records.data.0.links.0.label', $developer->brand_name));

        $this->actingAs($this->editor)->delete(route('admin.public-records.links.destroy', [$record, $link]))->assertSessionHas('success');
        $this->assertSame(0, $record->links()->count());
    }

    public function test_the_developer_filter_follows_brand_entity_and_project_links(): void
    {
        $developer = Developer::whereNotNull('published_at')->firstOrFail();
        $entity = DeveloperEntity::where('developer_id', $developer->id)->firstOrFail();
        $project = Project::where('developer_id', $developer->id)->firstOrFail();

        $links = [
            ['developer', $developer->id, 'https://example.com/brand'],
            ['developer_entity', $entity->id, 'https://example.com/entity'],
            ['project', $project->id, 'https://example.com/project'],
        ];

        foreach ($links as [$type, $id, $url]) {
            $record = $this->record(['source_url' => $url, 'title' => "About {$type}"]);
            $this->actingAs($this->editor)->post(route('admin.public-records.links.store', $record), [
                'linkable_type' => $type, 'linkable_id' => $id, 'relevance' => 'primary',
            ])->assertSessionHasNoErrors();
        }

        $this->record(['source_url' => 'https://example.com/unrelated', 'title' => 'About nobody']);

        $titles = [];
        $this->actingAs($this->editor)->get(route('admin.public-records.index', ['developer' => $developer->id]))
            ->assertInertia(function (Assert $page) use (&$titles) {
                $titles = array_column($page->toArray()['props']['records']['data'], 'title');
            });

        sort($titles);
        $this->assertSame(['About developer', 'About developer_entity', 'About project'], $titles);
    }

    public function test_a_record_is_neutral_until_a_reviewer_marks_it_adverse(): void
    {
        $record = $this->record();
        $this->assertSame('neutral', $record->impact->value);

        $this->actingAs($this->editor)->put(route('admin.public-records.update', $record), [
            'record_type' => 'regulatory_action',
            'impact' => 'adverse',
            'title' => $record->title,
            'summary' => $record->summary,
            'source_name' => $record->source_name,
            'source_url' => $record->source_url,
            'language' => 'en',
        ])->assertSessionHasNoErrors();

        $this->assertSame('adverse', $record->fresh()->impact->value);

        $this->actingAs($this->editor)->get(route('admin.public-records.index', ['impact' => 'adverse']))
            ->assertInertia(fn (Assert $page) => $page->has('records.data', 1)->where('records.data.0.impact', 'adverse'));
    }

    public function test_records_screen_is_closed_to_staff_without_records_manage(): void
    {
        $this->actingAs($this->staff('lead_manager'))->get(route('admin.public-records.index'))->assertForbidden();
    }
}
