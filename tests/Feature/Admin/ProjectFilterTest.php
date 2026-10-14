<?php

namespace Tests\Feature\Admin;

use App\Enums\ProjectStatus;
use App\Enums\PublishState;
use App\Models\City;
use App\Models\Developer;
use App\Models\Locality;
use App\Models\Project;
use App\Models\ReraAuthority;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Admin project list filters: free text plus developer / city / locality / type / status / listing / RERA. */
class ProjectFilterTest extends TestCase
{
    use RefreshDatabase;

    private City $ahmedabad;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
        $this->ahmedabad = City::where('slug', 'ahmedabad')->firstOrFail();
        $this->actingAs($this->staff('super_admin'));
    }

    private function developer(string $brand): Developer
    {
        return Developer::create(['slug' => Str::slug($brand), 'brand_name' => $brand]);
    }

    private function project(string $name, array $attributes = []): Project
    {
        return Project::create([
            'slug' => Str::slug($name),
            'name' => $name,
            'normalized_name' => Str::lower($name),
            'project_type' => 'residential',
            'city_id' => $this->ahmedabad->id,
            ...$attributes,
        ]);
    }

    /** @return list<string> project names on the page */
    private function names(array $query): array
    {
        $names = [];
        $this->get(route('admin.projects.index', $query))->assertOk()
            ->assertInertia(function (Assert $page) use (&$names) {
                $names = array_column($page->toArray()['props']['projects']['data'], 'name');
            });

        return $names;
    }

    public function test_search_matches_developer_brand_locality_and_address(): void
    {
        $shivalik = $this->developer('Shivalik Group');
        $bopal = Locality::where('slug', 'bopal')->firstOrFail();

        $this->project('Parkview Two', ['developer_id' => $shivalik->id]);
        $this->project('Sky Heights', ['locality_id' => $bopal->id]);
        $this->project('Riverfront Towers', ['address_line' => 'Ashram Road']);
        $this->project('Unrelated Enclave');

        $this->assertSame(['Parkview Two'], $this->names(['q' => 'shivalik']));
        $this->assertSame(['Sky Heights'], $this->names(['q' => 'bopal']));
        $this->assertSame(['Riverfront Towers'], $this->names(['q' => 'ashram']));
        $this->assertSame(['Unrelated Enclave'], $this->names(['q' => 'Unrelated']));
    }

    public function test_developer_filter_selects_one_brand_or_the_unmapped_ones(): void
    {
        $shivalik = $this->developer('Shivalik Group');
        $other = $this->developer('Ganesh Housing');

        $this->project('Parkview Two', ['developer_id' => $shivalik->id]);
        $this->project('Malabar County', ['developer_id' => $other->id]);
        $this->project('Orphan Residency');

        $this->assertSame(['Parkview Two'], $this->names(['developer' => $shivalik->id]));
        $this->assertSame(['Orphan Residency'], $this->names(['developer' => 'none']));
    }

    public function test_location_type_status_and_listing_filters_combine(): void
    {
        $bopal = Locality::where('slug', 'bopal')->firstOrFail();
        $gandhinagar = City::where('slug', 'gandhinagar')->firstOrFail();

        $wanted = $this->project('Bopal Business Hub', [
            'locality_id' => $bopal->id,
            'project_type' => 'commercial',
            'status' => ProjectStatus::Ongoing,
            'publish_state' => PublishState::Published,
        ]);
        $this->project('Bopal Homes', ['locality_id' => $bopal->id]); // residential, upcoming, draft
        $this->project('Gandhinagar Square', ['city_id' => $gandhinagar->id, 'project_type' => 'commercial']);

        $this->assertSame([$wanted->name], $this->names([
            'city' => $this->ahmedabad->id,
            'locality' => $bopal->id,
            'type' => 'commercial',
            'status' => 'ongoing',
            'state' => 'published',
        ]));
        // Drafts sort ahead of published projects, as on the unfiltered list.
        $this->assertSame(['Bopal Homes', 'Bopal Business Hub'], $this->names(['locality' => $bopal->id]));
        $this->assertSame(['Gandhinagar Square'], $this->names(['city' => $gandhinagar->id]));
    }

    public function test_locality_options_follow_the_chosen_city_and_developers_are_listed(): void
    {
        $this->project('Parkview Two', ['developer_id' => $this->developer('Shivalik Group')->id]);
        $this->developer('Brand Without Projects');

        $this->get(route('admin.projects.index', ['city' => $this->ahmedabad->id]))->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('options.developers', [['value' => (string) Developer::where('slug', 'shivalik-group')->value('id'), 'label' => 'Shivalik Group']])
                ->where('options.localities.0.label', Locality::where('city_id', $this->ahmedabad->id)->orderBy('name')->value('name'))
                ->has('options.cities'));

        $this->get(route('admin.projects.index'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('options.localities', []));
    }

    public function test_rera_filter_separates_imported_projects_from_hand_made_ones(): void
    {
        $linked = $this->project('Imported Project');
        $this->project('Hand Made Project');
        $linked->reraRegistrations()->create([
            'rera_authority_id' => ReraAuthority::firstOrFail()->id,
            'registration_number' => 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/Others/MAA00000/010101',
            'project_name_on_portal' => 'Imported Project',
            'source_url' => 'https://gujrera.gujarat.gov.in/project/MAA00000',
        ]);

        $this->assertSame(['Imported Project'], $this->names(['rera' => 'linked']));
        $this->assertSame(['Hand Made Project'], $this->names(['rera' => 'missing']));
        $this->assertSame(['Imported Project'], $this->names(['q' => 'MAA00000']));
    }

    public function test_unknown_filter_values_are_rejected(): void
    {
        $this->get(route('admin.projects.index', ['status' => 'bogus']))->assertSessionHasErrors('status');
        $this->get(route('admin.projects.index', ['developer' => 'drop table']))->assertSessionHasErrors('developer');
    }
}
