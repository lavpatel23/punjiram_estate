<?php

namespace Tests\Feature\Admin;

use App\Models\City;
use App\Models\Developer;
use App\Models\GujreraProject;
use App\Models\Locality;
use App\Models\Project;
use App\Models\ReraAuthority;
use App\Models\ReraRegistration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** The data-entry desk: add projects by hand, but import from GujRERA whenever we already have the row. */
class DataEntryTest extends TestCase
{
    use RefreshDatabase;

    private User $clerk;

    private City $ahmedabad;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
        $this->clerk = $this->staff('data_entry');
        $this->ahmedabad = City::where('slug', 'ahmedabad')->firstOrFail();
    }

    private function fixture(string $name = 'shivalik-residences'): array
    {
        return json_decode((string) file_get_contents(base_path("tests/Fixtures/rera/gujrera/{$name}.json")), true);
    }

    private function stage(string $name = 'shivalik-residences'): GujreraProject
    {
        $payload = $this->fixture($name);

        return GujreraProject::create([
            'project_id' => (int) $payload['projectId'],
            'project_name' => $payload['projectName'],
            'registration_no' => $payload['registrationNo'],
            'district' => 'Ahmedabad',
            'promoter_name' => 'Shivalik',
            'source_url' => $payload['sourceUrl'],
            'scrapped_data' => $payload,
        ]);
    }

    public function test_the_desk_opens_for_the_data_entry_role_but_not_for_a_lead_manager(): void
    {
        $this->actingAs($this->clerk)->get(route('admin.data-entry.index'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('admin/data-entry/index')->has('kpis')->has('gaps'));

        $this->actingAs($this->staff('lead_manager'))->get(route('admin.data-entry.index'))->assertForbidden();
    }

    public function test_the_data_entry_role_cannot_publish(): void
    {
        $project = Project::create([
            'slug' => 'manual-one', 'name' => 'Manual One', 'normalized_name' => 'manual one',
            'project_type' => 'residential', 'city_id' => $this->ahmedabad->id,
        ]);

        $this->actingAs($this->clerk)->post(route('admin.projects.publish', $project))->assertForbidden();
        $this->actingAs($this->clerk)->get(route('admin.review.index'))->assertOk(); // reading the queue is fine
    }

    public function test_a_rera_number_we_already_imported_warns_instead_of_adding_a_duplicate(): void
    {
        $registration = ReraRegistration::create([
            'rera_authority_id' => ReraAuthority::firstOrFail()->id,
            'registration_number' => 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA00001/010101',
            'project_name_on_portal' => 'Already Here',
            'source_url' => 'https://gujrera.gujarat.gov.in/x',
            'project_id' => Project::create([
                'slug' => 'already-here', 'name' => 'Already Here', 'normalized_name' => 'already here',
                'project_type' => 'residential', 'city_id' => $this->ahmedabad->id,
            ])->id,
        ]);

        $this->actingAs($this->clerk)->get(route('admin.projects.create', ['rera' => 'RAA00001']))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('lookup.state', 'imported')
                ->where('lookup.projectName', 'Already Here')
                ->where('lookup.registrationNumber', $registration->registration_number));
    }

    public function test_a_staged_gujrera_row_is_offered_and_imported_instead_of_being_retyped(): void
    {
        $staged = $this->stage();

        $this->actingAs($this->clerk)->get(route('admin.projects.create', ['rera' => $staged->registration_no]))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('lookup.state', 'staged')->where('lookup.id', $staged->id));

        // A pasted portal link finds the same row.
        $this->actingAs($this->clerk)
            ->get(route('admin.projects.create', ['rera' => "https://gujrera.gujarat.gov.in/viewProjectDetailPage?projectID={$staged->project_id}"]))
            ->assertInertia(fn (Assert $page) => $page->where('lookup.state', 'staged')->where('lookup.id', $staged->id));

        $this->actingAs($this->clerk)->post(route('admin.projects.import'), ['staged' => $staged->id])
            ->assertRedirect()
            ->assertSessionHas('success');

        $project = Project::where('name', $staged->project_name)->firstOrFail();
        $this->assertSame('rera_import', $project->data_origin);
        $this->assertNotNull($staged->fresh()->imported_at);
        $this->assertDatabaseHas('rera_registrations', ['registration_number' => $staged->registration_no, 'project_id' => $project->id]);
    }

    public function test_an_unknown_number_falls_through_to_the_form(): void
    {
        $this->actingAs($this->clerk)->get(route('admin.projects.create', ['rera' => 'PR/GJ/NOWHERE/0001']))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('lookup.state', 'unknown'));

        $this->actingAs($this->clerk)->get(route('admin.projects.create', ['rera' => 'PR']))
            ->assertInertia(fn (Assert $page) => $page->where('lookup', null));
    }

    public function test_a_project_is_added_by_hand_as_a_draft_with_a_new_brand(): void
    {
        $bopal = Locality::where('slug', 'bopal')->firstOrFail();

        $response = $this->actingAs($this->clerk)->post(route('admin.projects.store'), [
            'name' => 'Riverfront Greens',
            'new_developer' => 'Riverfront Builders',
            'project_type' => 'residential',
            'status' => 'ongoing',
            'city_id' => $this->ahmedabad->id,
            'locality_id' => $bopal->id,
            'address_line' => 'Near the lake',
            'pincode' => '380058',
            'total_units' => 120,
            'registration_number' => 'PR/GJ/PENDING/0001',
        ])->assertSessionHasNoErrors();

        $project = Project::where('name', 'Riverfront Greens')->firstOrFail();
        // "Save & open editor" lands on the project itself.
        $response->assertRedirect(route('admin.projects.edit', $project));
        $this->assertSame('admin_created', $project->data_origin);
        $this->assertSame('draft', $project->publish_state->value);
        $this->assertSame('riverfront-greens', $project->slug);
        $this->assertSame('Riverfront Builders', Developer::findOrFail($project->developer_id)->brand_name);
        $this->assertSame($bopal->id, $project->locality_id);
    }

    public function test_save_and_add_another_comes_straight_back_with_the_city_kept(): void
    {
        $this->actingAs($this->clerk)->post(route('admin.projects.store'), [
            'name' => 'Quick One',
            'developer_id' => Developer::create(['slug' => 'quick-builders', 'brand_name' => 'Quick Builders'])->id,
            'project_type' => 'commercial',
            'status' => 'upcoming',
            'city_id' => $this->ahmedabad->id,
            'again' => true,
        ])->assertRedirect(route('admin.projects.create', ['city' => $this->ahmedabad->id]));

        $this->assertDatabaseHas('projects', ['name' => 'Quick One', 'data_origin' => 'admin_created']);
    }

    public function test_a_project_needs_a_name_and_a_real_type(): void
    {
        $this->actingAs($this->clerk)->post(route('admin.projects.store'), [
            'name' => 'X',
            'project_type' => 'mansion',
            'status' => 'ongoing',
            'city_id' => $this->ahmedabad->id,
        ])->assertSessionHasErrors(['name', 'project_type']);

        $this->assertDatabaseCount('projects', 0);
    }

    public function test_the_developer_can_be_filled_in_later(): void
    {
        $this->actingAs($this->clerk)->post(route('admin.projects.store'), [
            'name' => 'Nameless Builder Project',
            'project_type' => 'residential',
            'status' => 'upcoming',
            'city_id' => $this->ahmedabad->id,
        ])->assertSessionHasNoErrors();

        $this->assertNull(Project::where('name', 'Nameless Builder Project')->firstOrFail()->developer_id);
    }

    public function test_two_projects_with_the_same_name_get_different_slugs(): void
    {
        foreach (['First', 'Second'] as $i => $unused) {
            $this->actingAs($this->clerk)->post(route('admin.projects.store'), [
                'name' => 'Same Name Heights',
                'new_developer' => "Builder {$i}",
                'project_type' => 'residential',
                'status' => 'upcoming',
                'city_id' => $this->ahmedabad->id,
            ])->assertSessionHasNoErrors();
        }

        $this->assertSame(['same-name-heights', 'same-name-heights-2'], Project::orderBy('id')->pluck('slug')->all());
    }

    public function test_the_editor_says_what_is_missing_and_who_touched_the_project(): void
    {
        $project = Project::create([
            'slug' => 'half-done', 'name' => 'Half Done', 'normalized_name' => 'half done',
            'project_type' => 'residential', 'city_id' => $this->ahmedabad->id, 'data_origin' => 'admin_created',
        ]);

        $this->actingAs($this->clerk)->put(route('admin.projects.update', $project), [
            'name' => 'Half Done Towers',
            'slug' => $project->slug,
            'project_type' => 'residential',
            'status' => 'ongoing',
            'locality_id' => Locality::where('slug', 'bopal')->value('id'),
        ])->assertSessionHasNoErrors();

        $this->actingAs($this->clerk)->get(route('admin.projects.edit', $project))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                // Every check carries its group and whether it blocks publishing.
                ->where('completeness', fn ($items) => collect($items)->every(fn ($i) => isset($i['group'], $i['label'], $i['done']))
                    && collect($items)->firstWhere('label', 'Developer brand')['done'] === false
                    && collect($items)->firstWhere('label', 'Developer brand')['required'] === true
                    && collect($items)->firstWhere('label', 'Area (locality)')['done'] === true)
                // And the editor shows who changed what.
                ->where('activity.0.actor', $this->clerk->name)
                ->where('activity.0.action', 'updated')
                ->where('activity.0.fields', fn ($fields) => collect($fields)->contains('name')));
    }

    public function test_the_audit_log_can_be_narrowed_to_one_person(): void
    {
        $other = $this->staff('content_reviewer');

        $this->actingAs($this->clerk)->post(route('admin.projects.store'), [
            'name' => 'Mine Only', 'project_type' => 'residential', 'status' => 'upcoming', 'city_id' => $this->ahmedabad->id,
        ]);

        $admin = $this->staff('super_admin');
        $this->actingAs($admin)->get(route('admin.audit.index', ['actor' => $this->clerk->id]))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('logs.data', fn ($logs) => count($logs) > 0 && collect($logs)->every(fn ($l) => $l['actor'] === $this->clerk->name))
                ->where('actors', fn ($actors) => collect($actors)->pluck('label')->contains($this->clerk->name)));

        $this->actingAs($admin)->get(route('admin.audit.index', ['actor' => $other->id]))
            ->assertInertia(fn (Assert $page) => $page->where('logs.data', []));
    }

    public function test_the_desk_lists_what_each_draft_still_needs(): void
    {
        Project::create([
            'slug' => 'gap-project', 'name' => 'Gap Project', 'normalized_name' => 'gap project',
            'project_type' => 'residential', 'city_id' => $this->ahmedabad->id, 'data_origin' => 'admin_created',
        ]);

        $this->actingAs($this->clerk)->get(route('admin.data-entry.index'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('recent.0.name', 'Gap Project')
                ->where('recent.0.missing', ['developer', 'locality', 'RERA link'])
                ->where('gaps.developer', 1)
                ->where('kpis.addedToday', 1));
    }
}
