<?php

namespace Tests\Feature\Web;

use App\Models\Comparison;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CompareAndSaveTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedPublishedDemo();
    }

    public function test_compare_tray_works_without_an_account(): void
    {
        $this->post(route('compare.toggle', ['projects', 'shivalik-residences']))->assertRedirect();
        $this->post(route('compare.toggle', ['projects', 'shivalik-sharda-parkview-2']));

        $this->get(route('compare.show', 'projects'))->assertOk()->assertInertia(fn ($page) => $page
            ->component('public/compare')
            ->has('items', 2)
            ->where('compare.project.0.slug', 'shivalik-residences')
            ->where('rows', fn ($rows) => collect($rows)->pluck('label')->contains('Original completion')));

        // Toggling again removes it.
        $this->post(route('compare.toggle', ['projects', 'shivalik-residences']));
        $this->get(route('compare.show', 'projects'))->assertInertia(fn ($page) => $page->has('items', 1));
    }

    public function test_more_can_be_picked_from_the_comparison_page_itself(): void
    {
        // Nothing picked yet: the page offers everything published.
        $this->get(route('compare.show', 'projects'))->assertOk()->assertInertia(fn ($page) => $page
            ->has('items', 0)
            ->where('choices', fn ($choices) => collect($choices)->pluck('slug')->sort()->values()->all()
                === ['shivalik-residences', 'shivalik-sharda-parkview-2']));

        $this->post(route('compare.toggle', ['projects', 'shivalik-residences']));

        // What is already picked drops out of the choices, and the hint names the developer.
        $this->get(route('compare.show', 'projects'))->assertInertia(fn ($page) => $page
            ->has('items', 1)
            ->has('choices', 1)
            ->where('choices.0.slug', 'shivalik-sharda-parkview-2')
            ->where('choices.0.hint', fn ($hint) => str_contains((string) $hint, 'Shivalik Group')));

        // Adding the second one from here completes the comparison.
        $this->post(route('compare.toggle', ['projects', 'shivalik-sharda-parkview-2']));
        $this->get(route('compare.show', 'projects'))->assertInertia(fn ($page) => $page->has('items', 2)->has('choices', 0));
    }

    public function test_the_picker_search_narrows_the_choices(): void
    {
        $this->get(route('compare.show', ['projects', 'add_q' => 'parkview']))
            ->assertInertia(fn ($page) => $page->has('choices', 1)->where('choices.0.slug', 'shivalik-sharda-parkview-2'));

        // The developer's name finds all of their projects.
        $this->get(route('compare.show', ['projects', 'add_q' => 'shivalik group']))
            ->assertInertia(fn ($page) => $page->has('choices', 2));

        $this->get(route('compare.show', ['projects', 'add_q' => 'nothing like this']))
            ->assertInertia(fn ($page) => $page->has('choices', 0));
    }

    public function test_developers_can_be_picked_the_same_way(): void
    {
        $this->get(route('compare.show', 'developers'))->assertOk()->assertInertia(fn ($page) => $page
            ->where('type', 'developer')
            ->where('choices.0.slug', 'shivalik-group')
            ->where('choices.0.hint', '2 projects'));

        $this->post(route('compare.toggle', ['developers', 'shivalik-group']));

        $this->get(route('compare.show', 'developers'))->assertInertia(fn ($page) => $page->has('items', 1)->has('choices', 0));
    }

    public function test_a_saved_comparison_is_fixed_and_offers_no_picker(): void
    {
        $this->post(route('compare.toggle', ['projects', 'shivalik-residences']));
        $this->post(route('compare.toggle', ['projects', 'shivalik-sharda-parkview-2']));
        $this->post(route('compare.save', 'projects'));

        $this->get(route('compare.saved', Comparison::firstOrFail()->public_id))->assertOk()
            ->assertInertia(fn ($page) => $page->has('items', 2)->where('choices', []));
    }

    public function test_compare_is_capped_at_four(): void
    {
        session(['compare.project' => [901, 902, 903, 904]]);

        $this->post(route('compare.toggle', ['projects', 'shivalik-residences']))->assertSessionHas('error');
    }

    public function test_comparisons_can_be_saved_and_shared(): void
    {
        $buyer = User::factory()->create();
        $this->actingAs($buyer)->post(route('compare.toggle', ['projects', 'shivalik-residences']));
        $this->actingAs($buyer)->post(route('compare.toggle', ['projects', 'shivalik-sharda-parkview-2']));

        $response = $this->actingAs($buyer)->post(route('compare.save', 'projects'));
        $comparison = Comparison::firstOrFail();
        $response->assertRedirect(route('compare.saved', $comparison->public_id));

        auth()->logout();
        $this->get(route('compare.saved', $comparison->public_id))->assertOk()->assertInertia(fn ($page) => $page->has('items', 2)->where('savedId', $comparison->public_id));

        $this->actingAs($buyer)->get(route('account.comparisons'))->assertInertia(fn ($page) => $page->has('comparisons', 1));
    }

    public function test_linkable_comparison_via_query_string(): void
    {
        $this->get(route('compare.show', ['projects', 'items' => 'shivalik-residences,shivalik-sharda-parkview-2,not-a-project']))
            ->assertInertia(fn ($page) => $page->has('items', 2));
        $this->get(route('compare.show', ['developers', 'items' => 'shivalik-group']))
            ->assertInertia(fn ($page) => $page->where('type', 'developer')->has('items', 1));
    }

    public function test_saving_needs_an_account_and_shows_in_the_account(): void
    {
        $this->post(route('saved.toggle', ['projects', 'shivalik-residences']))->assertRedirect(route('login'));

        $buyer = User::factory()->create();
        $this->actingAs($buyer)->post(route('saved.toggle', ['projects', 'shivalik-residences']))->assertSessionHas('success');
        $this->actingAs($buyer)->post(route('saved.toggle', ['developers', 'shivalik-group']));

        $this->actingAs($buyer)->get(route('account.saved'))->assertOk()->assertInertia(fn ($page) => $page
            ->has('projects', 1)->has('developers', 1)
            ->where('saved.project', ['shivalik-residences']));

        $this->actingAs($buyer)->post(route('saved.toggle', ['projects', 'shivalik-residences']));
        $this->actingAs($buyer)->get(route('account.saved'))->assertInertia(fn ($page) => $page->has('projects', 0));
    }

    public function test_account_pages_render(): void
    {
        $buyer = User::factory()->create();

        foreach (['account.dashboard' => 'account/dashboard', 'account.saved' => 'account/saved', 'account.comparisons' => 'account/comparisons', 'account.enquiries' => 'account/enquiries', 'account.documents' => 'account/documents'] as $route => $component) {
            $this->actingAs($buyer)->get(route($route))->assertOk()->assertInertia(fn ($page) => $page->component($component));
        }
    }
}
