<?php

namespace Tests\Feature\Web;

use App\Models\City;
use App\Models\Project;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** The header city switcher and the area filter that follows it. */
class CityAndFiltersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedPublishedDemo();
    }

    public function test_every_page_knows_which_city_is_being_browsed(): void
    {
        $this->get(route('home'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('city.slug', 'ahmedabad') // tier 1 comes first
                ->has('cities', 2)
                ->where('cities.1.slug', 'gandhinagar'));
    }

    public function test_switching_city_is_remembered_across_pages(): void
    {
        $this->from(route('home'))->post(route('city.switch', 'gandhinagar'))->assertRedirect(route('home'));

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->where('city.slug', 'gandhinagar'));
        $this->get(route('properties.index'))->assertInertia(fn (Assert $page) => $page->where('city.slug', 'gandhinagar'));
    }

    public function test_switching_from_a_filtered_list_lands_on_the_new_city(): void
    {
        // The old locality belongs to the old city, so we cannot keep the filters.
        $this->from(route('properties.index', ['locality' => 'bopal']))
            ->post(route('city.switch', 'gandhinagar'))
            ->assertRedirect('/gandhinagar');
    }

    public function test_an_unknown_or_inactive_city_cannot_be_chosen(): void
    {
        $this->post(route('city.switch', 'mumbai'))->assertNotFound();

        City::where('slug', 'gandhinagar')->update(['is_active' => false]);
        $this->post(route('city.switch', 'gandhinagar'))->assertNotFound();
    }

    public function test_opening_a_city_category_page_switches_the_header_to_it(): void
    {
        $this->get('/gandhinagar')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('city.slug', 'gandhinagar'));

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->where('city.slug', 'gandhinagar'));
    }

    public function test_the_home_search_offers_the_areas_of_the_chosen_city_with_counts(): void
    {
        $this->get(route('home'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('city.name', 'Ahmedabad')
                ->where('city.localities', fn ($localities) => collect($localities)->pluck('name')->contains('Science City')
                    && collect($localities)->every(fn ($l) => array_key_exists('count', $l))));
    }

    public function test_the_hero_search_suggests_projects_and_builders_as_well_as_areas(): void
    {
        $project = Project::whereNotNull('published_at')->firstOrFail();
        $word = Str::before($project->name, ' ');

        $this->get(route('home', ['q' => $word]))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('suggestions.projects', fn ($projects) => collect($projects)->pluck('label')->contains($project->name)
                    && collect($projects)->every(fn ($p) => filled($p['href'])))
                ->where('suggestions.developers', fn ($developers) => collect($developers)->every(fn ($d) => filled($d['href']))));
    }

    public function test_one_letter_is_not_enough_to_search_and_nothing_unpublished_is_suggested(): void
    {
        $this->get(route('home', ['q' => 'a']))
            ->assertInertia(fn (Assert $page) => $page->where('suggestions.projects', [])->where('suggestions.developers', []));

        $draft = Project::create([
            'slug' => 'secret-tower', 'name' => 'Secret Tower', 'normalized_name' => 'secret tower',
            'project_type' => 'residential', 'city_id' => City::where('slug', 'ahmedabad')->value('id'),
        ]);

        $this->get(route('home', ['q' => 'secret']))
            ->assertInertia(fn (Assert $page) => $page->where('suggestions.projects', []));

        $this->assertSame('draft', $draft->fresh()->publish_state->value);
    }

    public function test_suggestions_stay_inside_the_chosen_city(): void
    {
        $project = Project::whereNotNull('published_at')->firstOrFail();
        $word = Str::before($project->name, ' ');

        $this->post(route('city.switch', 'gandhinagar'));

        $this->get(route('home', ['q' => $word]))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('suggestions.projects', fn ($projects) => ! collect($projects)->pluck('label')->contains($project->name)));
    }

    public function test_the_properties_filter_lists_areas_with_how_many_projects_each_has(): void
    {
        $this->get(route('properties.index'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('options.localities', fn ($localities) => collect($localities)->every(
                    fn ($l) => array_key_exists('count', $l) && array_key_exists('slug', $l),
                ))
                ->where('options.localities', fn ($localities) => collect($localities)->sum('count') > 0));
    }

    public function test_the_area_filter_narrows_the_results(): void
    {
        $all = 0;
        $areas = [];
        $this->get(route('properties.index'))->assertInertia(function (Assert $page) use (&$all, &$areas) {
            $props = $page->toArray()['props'];
            $all = $props['results']['total'];
            $areas = $props['options']['localities'];
        });

        $area = collect($areas)->firstWhere('count', '>', 0);
        $this->assertNotNull($area, 'The demo data should put at least one project in an area.');

        $this->get(route('properties.index', ['locality' => $area['slug']]))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.locality', $area['slug'])
                ->where('results.total', fn ($total) => $total === $area['count'] && $total <= $all));
    }
}
