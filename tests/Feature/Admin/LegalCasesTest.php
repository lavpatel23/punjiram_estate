<?php

namespace Tests\Feature\Admin;

use App\Models\Court;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\LegalCase;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Court cases: case, parties and hearings, published only once a party links it to someone. */
class LegalCasesTest extends TestCase
{
    use RefreshDatabase;

    private User $editor;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedPublishedDemo();
        $this->editor = $this->staff('content_reviewer');
    }

    private function court(): Court
    {
        if ($court = Court::first()) {
            return $court;
        }

        $this->actingAs($this->editor)->post(route('admin.courts.store'), [
            'name' => 'Gujarat State Consumer Disputes Redressal Commission',
            'court_type' => 'consumer_state',
        ])->assertSessionHas('success');

        return Court::firstOrFail();
    }

    private function case(array $attributes = []): LegalCase
    {
        $this->actingAs($this->editor)->post(route('admin.legal-cases.store'), [
            'court_id' => $this->court()->id,
            'case_number' => 'CC/2026/114',
            'case_type' => 'Consumer Complaint',
            'title' => 'A homebuyer vs Shivalik Developers Pvt Ltd',
            'filed_on' => '2026-03-02',
            'status' => 'pending',
            ...$attributes,
        ])->assertSessionHasNoErrors();

        return LegalCase::latest('id')->firstOrFail();
    }

    public function test_a_court_is_only_listed_once(): void
    {
        $court = $this->court();

        $this->actingAs($this->editor)->post(route('admin.courts.store'), [
            'name' => $court->name, 'court_type' => 'consumer_state',
        ])->assertSessionHas('error');

        $this->assertDatabaseCount('courts', 1);
    }

    public function test_the_same_case_number_cannot_be_recorded_twice_for_a_court(): void
    {
        $case = $this->case();

        $this->actingAs($this->editor)->post(route('admin.legal-cases.store'), [
            'court_id' => $case->court_id, 'case_number' => 'CC/2026/114', 'status' => 'pending',
        ])->assertSessionHasErrors('case_number');
    }

    public function test_publishing_needs_a_party_and_a_neutral_summary(): void
    {
        $case = $this->case();

        $this->actingAs($this->editor)->post(route('admin.legal-cases.publish', $case), ['action' => 'publish'])
            ->assertSessionHas('error');

        $entity = DeveloperEntity::firstOrFail();
        $this->actingAs($this->editor)->post(route('admin.legal-cases.parties.store', $case), [
            'party_role' => 'opposite_party',
            'party_name_display' => $entity->legal_name,
            'linkable_type' => 'developer_entity',
            'linkable_id' => $entity->id,
        ])->assertSessionHasNoErrors();

        // Party added, summary still missing.
        $this->actingAs($this->editor)->post(route('admin.legal-cases.publish', $case), ['action' => 'publish'])
            ->assertSessionHas('error');
        $this->assertFalse($case->fresh()->is_published);

        $this->actingAs($this->editor)->put(route('admin.legal-cases.update', $case), [
            'court_id' => $case->court_id,
            'case_number' => $case->case_number,
            'status' => 'pending',
            'nature_summary' => 'A buyer asks the commission to order possession and interest for the delay.',
        ])->assertSessionHasNoErrors();

        $this->actingAs($this->editor)->post(route('admin.legal-cases.publish', $case), ['action' => 'publish'])
            ->assertSessionHas('success');
        $this->assertTrue($case->fresh()->is_published);
    }

    public function test_a_published_case_shows_on_the_developer_profile(): void
    {
        $case = $this->case();
        $entity = DeveloperEntity::whereNotNull('developer_id')->firstOrFail();
        $developer = Developer::findOrFail($entity->developer_id);

        $this->actingAs($this->editor)->post(route('admin.legal-cases.parties.store', $case), [
            'party_role' => 'opposite_party',
            'party_name_display' => $entity->legal_name,
            'linkable_type' => 'developer_entity',
            'linkable_id' => $entity->id,
        ]);
        $this->actingAs($this->editor)->put(route('admin.legal-cases.update', $case), [
            'court_id' => $case->court_id,
            'case_number' => $case->case_number,
            'status' => 'pending',
            'nature_summary' => 'A buyer asks the commission to order possession and interest for the delay.',
        ]);
        $this->actingAs($this->editor)->post(route('admin.legal-cases.publish', $case), ['action' => 'publish']);

        auth()->logout();
        $this->get(route('developers.show', $developer->slug))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('cases.0.number', 'CC/2026/114')
                ->where('cases.0.court', 'Gujarat State Consumer Disputes Redressal Commission')
                ->where('cases.0.summary', 'A buyer asks the commission to order possession and interest for the delay.'));
    }

    public function test_a_party_can_be_the_brand_itself_and_reaches_its_profile(): void
    {
        $case = $this->case();
        $developer = Developer::whereNotNull('published_at')->firstOrFail();

        $this->actingAs($this->editor)->post(route('admin.legal-cases.parties.store', $case), [
            'party_role' => 'opposite_party',
            'party_name_display' => $developer->brand_name,
            'linkable_type' => 'developer',
            'linkable_id' => $developer->id,
        ])->assertSessionHasNoErrors();

        $this->assertSame($developer->id, $case->parties()->value('developer_id'));

        $this->actingAs($this->editor)->put(route('admin.legal-cases.update', $case), [
            'court_id' => $case->court_id, 'case_number' => $case->case_number, 'status' => 'pending',
            'nature_summary' => 'A buyer asks the commission to order possession and interest for the delay.',
        ]);
        $this->actingAs($this->editor)->post(route('admin.legal-cases.publish', $case), ['action' => 'publish'])->assertSessionHas('success');

        auth()->logout();
        $this->get(route('developers.show', $developer->slug))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('cases.0.number', 'CC/2026/114'));
    }

    public function test_a_case_linked_to_a_project_shows_on_the_project_page(): void
    {
        $case = $this->case();
        $project = Project::whereNotNull('published_at')->firstOrFail();

        $this->actingAs($this->editor)->post(route('admin.legal-cases.parties.store', $case), [
            'party_role' => 'respondent',
            'party_name_display' => $project->name,
            'linkable_type' => 'project',
            'linkable_id' => $project->id,
        ]);
        $this->actingAs($this->editor)->put(route('admin.legal-cases.update', $case), [
            'court_id' => $case->court_id, 'case_number' => $case->case_number, 'status' => 'pending',
            'nature_summary' => 'A buyer asks the commission to order possession and interest for the delay.',
        ]);
        $this->actingAs($this->editor)->post(route('admin.legal-cases.publish', $case), ['action' => 'publish']);

        auth()->logout();
        $this->get(route('projects.show', $project->slug))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('records.cases.0.number', 'CC/2026/114')
                ->where('records.cases.0.court', 'Gujarat State Consumer Disputes Redressal Commission'));
    }

    public function test_the_developer_filter_follows_brand_entity_and_project_parties(): void
    {
        $developer = Developer::whereNotNull('published_at')->firstOrFail();
        $entity = DeveloperEntity::where('developer_id', $developer->id)->firstOrFail();
        $project = Project::where('developer_id', $developer->id)->firstOrFail();

        $byBrand = $this->case();
        $byEntity = $this->case(['case_number' => 'CC/2026/115']);
        $byProject = $this->case(['case_number' => 'CC/2026/116']);
        $unrelated = $this->case(['case_number' => 'CC/2026/117']);

        foreach ([[$byBrand, 'developer', $developer->id], [$byEntity, 'developer_entity', $entity->id], [$byProject, 'project', $project->id]] as [$case, $type, $id]) {
            $this->actingAs($this->editor)->post(route('admin.legal-cases.parties.store', $case), [
                'party_role' => 'opposite_party', 'party_name_display' => 'Party', 'linkable_type' => $type, 'linkable_id' => $id,
            ])->assertSessionHasNoErrors();
        }

        $numbers = collect($this->props(route('admin.legal-cases.index', ['developer' => $developer->id]))['cases']['data'])
            ->pluck('caseNumber')->sort()->values()->all();

        $this->assertSame(['CC/2026/114', 'CC/2026/115', 'CC/2026/116'], $numbers);
        $this->assertNotContains($unrelated->case_number, $numbers);
    }

    public function test_a_party_cannot_point_at_two_subjects_at_once(): void
    {
        $case = $this->case();
        $developer = Developer::firstOrFail();
        $project = Project::firstOrFail();

        $this->expectException(QueryException::class);

        $case->parties()->create([
            'party_role' => 'respondent',
            'party_name_display' => 'Both at once',
            'developer_id' => $developer->id,
            'project_id' => $project->id,
        ]);
    }

    public function test_parties_without_a_link_are_allowed_for_private_individuals(): void
    {
        $case = $this->case();

        $this->actingAs($this->editor)->post(route('admin.legal-cases.parties.store', $case), [
            'party_role' => 'complainant',
            'party_name_display' => 'A homebuyer',
        ])->assertSessionHasNoErrors();

        $this->actingAs($this->editor)->get(route('admin.legal-cases.show', $case))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('admin/legal-cases/show')
                ->where('case.parties.0.name', 'A homebuyer')
                ->where('case.parties.0.label', null));
    }

    public function test_the_outcome_is_recorded_for_the_score(): void
    {
        $case = $this->case();
        $this->assertSame('pending', $case->outcome->value); // nothing counts against a developer by default

        $this->actingAs($this->editor)->put(route('admin.legal-cases.update', $case), [
            'court_id' => $case->court_id,
            'case_number' => $case->case_number,
            'status' => 'disposed',
            'outcome' => 'against_developer',
        ])->assertSessionHasNoErrors();

        $this->assertSame('against_developer', $case->fresh()->outcome->value);

        $this->actingAs($this->editor)->put(route('admin.legal-cases.update', $case), [
            'court_id' => $case->court_id, 'case_number' => $case->case_number, 'status' => 'disposed', 'outcome' => 'guilty',
        ])->assertSessionHasErrors('outcome');
    }

    public function test_hearings_are_recorded_and_removed(): void
    {
        $case = $this->case();

        $this->actingAs($this->editor)->post(route('admin.legal-cases.events.store', $case), [
            'event_date' => '2026-05-14', 'event_type' => 'hearing', 'summary' => 'Matter adjourned at the request of both sides.',
        ])->assertSessionHasNoErrors();

        $event = $case->events()->firstOrFail();
        $this->actingAs($this->editor)->get(route('admin.legal-cases.show', $case))
            ->assertInertia(fn (Assert $page) => $page->where('case.events.0.type', 'hearing'));

        $this->actingAs($this->editor)->delete(route('admin.legal-cases.events.destroy', [$case, $event]))->assertSessionHas('success');
        $this->assertSame(0, $case->events()->count());
    }

    public function test_list_filters_by_court_status_and_text(): void
    {
        $case = $this->case();
        $this->case(['case_number' => 'CP/2026/9', 'status' => 'disposed', 'title' => 'Bank vs Someone Else']);

        $names = fn (array $query) => collect($this->props(route('admin.legal-cases.index', $query))['cases']['data'])->pluck('caseNumber')->all();

        $this->assertSame(['CC/2026/114'], $names(['q' => 'homebuyer']));
        $this->assertSame(['CP/2026/9'], $names(['status' => 'disposed']));
        $this->assertSame(['CP/2026/9', 'CC/2026/114'], $names(['court' => $case->court_id]));
        $this->assertSame([], $names(['state' => 'published']));
    }

    public function test_deleting_a_case_takes_its_parties_and_hearings_with_it(): void
    {
        $case = $this->case();
        $this->actingAs($this->editor)->post(route('admin.legal-cases.parties.store', $case), [
            'party_role' => 'complainant', 'party_name_display' => 'A homebuyer',
        ]);
        $this->actingAs($this->editor)->post(route('admin.legal-cases.events.store', $case), [
            'event_date' => '2026-05-14', 'event_type' => 'hearing',
        ]);

        $this->actingAs($this->editor)->delete(route('admin.legal-cases.destroy', $case))->assertRedirect(route('admin.legal-cases.index'));

        $this->assertDatabaseCount('legal_cases', 0);
        $this->assertDatabaseCount('legal_case_parties', 0);
        $this->assertDatabaseCount('legal_case_events', 0);
    }

    public function test_court_cases_are_closed_to_staff_without_records_manage(): void
    {
        $this->actingAs($this->staff('lead_manager'))->get(route('admin.legal-cases.index'))->assertForbidden();
    }

    /** @return array<string, mixed> */
    private function props(string $url): array
    {
        $props = [];
        $this->actingAs($this->editor)->get($url)->assertOk()->assertInertia(function (Assert $page) use (&$props) {
            $props = $page->toArray()['props'];
        });

        return $props;
    }
}
