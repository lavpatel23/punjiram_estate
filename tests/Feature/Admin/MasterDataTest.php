<?php

namespace Tests\Feature\Admin;

use App\Enums\PublishState;
use App\Models\Amenity;
use App\Models\City;
use App\Models\Locality;
use App\Models\Project;
use App\Models\State;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/** Admin master data: cities, localities (aliases + re-match), amenities, and project archive / restore. */
class MasterDataTest extends TestCase
{
    use RefreshDatabase;

    private User $editor;

    private City $ahmedabad;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedBasics();
        $this->editor = $this->staff('content_reviewer');
        $this->ahmedabad = City::where('slug', 'ahmedabad')->firstOrFail();
    }

    private function project(array $attributes = []): Project
    {
        static $n = 0;
        $n++;

        return Project::create([
            'slug' => "test-project-{$n}",
            'name' => "Test Project {$n}",
            'normalized_name' => "test project {$n}",
            'project_type' => 'residential',
            'city_id' => $this->ahmedabad->id,
            ...$attributes,
        ]);
    }

    public function test_localities_page_lists_cities_and_localities_with_project_counts(): void
    {
        $bopal = Locality::where('slug', 'bopal')->firstOrFail();
        $this->project(['locality_id' => $bopal->id]);

        $this->actingAs($this->editor)->get(route('admin.localities.index', ['city' => $this->ahmedabad->id, 'q' => 'bopal']))->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/localities/index')
                ->where('city', $this->ahmedabad->id)
                ->has('cities', 2)
                ->where('localities.data.0.name', 'Bopal')
                ->where('localities.data.0.projects', 1)
                ->where('localities.data.1.name', 'South Bopal'));

        $this->actingAs($this->editor)->get(route('admin.amenities.index'))->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/amenities/index')->has('amenities', count(ReferenceDataSeeder::AMENITIES)));
    }

    public function test_create_and_update_a_city(): void
    {
        $state = State::firstOrFail();

        $this->actingAs($this->editor)->post(route('admin.cities.store'), ['name' => 'Vadodara', 'state_id' => $state->id, 'tier' => 2])
            ->assertSessionHasNoErrors();
        $city = City::where('slug', 'vadodara')->firstOrFail();
        $this->assertSame(2, $city->tier);
        $this->assertTrue($city->is_active);

        $this->actingAs($this->editor)->put(route('admin.cities.update', $city), ['name' => 'Vadodara', 'state_id' => $state->id, 'tier' => 4])
            ->assertSessionHasErrors('tier');

        $this->actingAs($this->editor)->put(route('admin.cities.update', $city), ['name' => 'Baroda', 'slug' => 'ahmedabad', 'state_id' => $state->id])
            ->assertSessionHasErrors('slug');

        $this->actingAs($this->editor)->put(route('admin.cities.update', $city), ['name' => 'Baroda', 'state_id' => $state->id, 'is_active' => false])
            ->assertSessionHasNoErrors();
        $this->assertSame('baroda', $city->fresh()->slug);
        $this->assertFalse($city->fresh()->is_active);

        // Unused, so it can be deleted.
        $this->actingAs($this->editor)->delete(route('admin.cities.destroy', $city))->assertSessionHas('success');
        $this->assertDatabaseMissing('cities', ['id' => $city->id]);
    }

    public function test_create_and_update_a_locality_with_aliases(): void
    {
        $this->actingAs($this->editor)->post(route('admin.localities.store'), [
            'city_id' => $this->ahmedabad->id,
            'name' => 'Iscon',
            'locality_type' => 'locality',
            'aliases' => 'ISKCON Cross Road, Iscon Circle , iskcon cross road',
            'pincode' => '380015',
        ])->assertSessionHasNoErrors();

        $locality = Locality::where('city_id', $this->ahmedabad->id)->where('slug', 'iscon')->firstOrFail();
        $this->assertSame(['ISKCON Cross Road', 'Iscon Circle'], $locality->aliases);

        // Same name in the same city gets a distinct slug.
        $this->actingAs($this->editor)->post(route('admin.localities.store'), [
            'city_id' => $this->ahmedabad->id, 'name' => 'Iscon', 'locality_type' => 'locality',
        ])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('localities', ['city_id' => $this->ahmedabad->id, 'slug' => 'iscon-2']);

        $this->actingAs($this->editor)->put(route('admin.localities.update', $locality), [
            'name' => 'ISKCON', 'locality_type' => 'micro_market', 'aliases' => ['Iscon Circle', 'Iskon'], 'pincode' => '12',
        ])->assertSessionHasErrors('pincode');

        $this->actingAs($this->editor)->put(route('admin.localities.update', $locality), [
            'name' => 'ISKCON', 'slug' => 'iscon', 'locality_type' => 'micro_market', 'aliases' => ['Iscon Circle', 'Iskon'],
        ])->assertSessionHasNoErrors();

        $locality->refresh();
        $this->assertSame('ISKCON', $locality->name);
        $this->assertSame('micro_market', $locality->locality_type);
        $this->assertSame(['Iscon Circle', 'Iskon'], $locality->aliases);
    }

    public function test_deleting_a_city_or_locality_in_use_is_refused_but_deactivating_works(): void
    {
        $bopal = Locality::where('slug', 'bopal')->firstOrFail();
        $this->project(['locality_id' => $bopal->id]);

        $this->actingAs($this->editor)->delete(route('admin.localities.destroy', $bopal))
            ->assertSessionHas('error', fn ($m) => str_contains($m, '1 project'));
        $this->assertDatabaseHas('localities', ['id' => $bopal->id]);

        $this->actingAs($this->editor)->delete(route('admin.cities.destroy', $this->ahmedabad))->assertSessionHas('error');
        $this->assertDatabaseHas('cities', ['id' => $this->ahmedabad->id]);

        $this->actingAs($this->editor)->put(route('admin.localities.update', $bopal), [
            'name' => 'Bopal', 'slug' => 'bopal', 'locality_type' => 'locality', 'aliases' => [], 'is_active' => false,
        ])->assertSessionHasNoErrors();
        $this->assertFalse($bopal->fresh()->is_active);

        // An unused locality can be deleted.
        $ghuma = Locality::where('slug', 'ghuma')->firstOrFail();
        $this->actingAs($this->editor)->delete(route('admin.localities.destroy', $ghuma))->assertSessionHas('success');
        $this->assertDatabaseMissing('localities', ['id' => $ghuma->id]);
    }

    public function test_amenity_crud_and_delete_refused_when_used(): void
    {
        $this->actingAs($this->editor)->post(route('admin.amenities.store'), [
            'name' => 'Yoga Deck', 'category' => 'wellness', 'icon' => 'flower', 'portal_label' => 'Yoga', 'sort_order' => 5,
        ])->assertSessionHasNoErrors();
        $amenity = Amenity::where('slug', 'yoga-deck')->firstOrFail();
        $this->assertSame('Yoga', $amenity->portal_label);

        $this->actingAs($this->editor)->post(route('admin.amenities.store'), ['name' => 'Pool 2', 'category' => 'lifestyle', 'portal_label' => 'Pool'])
            ->assertSessionHasErrors('portal_label');
        $this->actingAs($this->editor)->post(route('admin.amenities.store'), ['name' => 'X', 'category' => 'nope'])
            ->assertSessionHasErrors('category');

        $this->actingAs($this->editor)->put(route('admin.amenities.update', $amenity), ['name' => 'Yoga Lawn', 'category' => 'green', 'portal_label' => ''])
            ->assertSessionHasNoErrors();
        $amenity->refresh();
        $this->assertSame(['yoga-lawn', 'green', null], [$amenity->slug, $amenity->category, $amenity->portal_label]);

        $pool = Amenity::where('slug', 'swimming-pool')->firstOrFail();
        DB::table('project_amenities')->insert(['project_id' => $this->project()->id, 'amenity_id' => $pool->id]);
        $this->actingAs($this->editor)->delete(route('admin.amenities.destroy', $pool))->assertSessionHas('error');
        $this->assertDatabaseHas('amenities', ['id' => $pool->id]);

        $this->actingAs($this->editor)->delete(route('admin.amenities.destroy', $amenity))->assertSessionHas('success');
        $this->assertDatabaseMissing('amenities', ['id' => $amenity->id]);
    }

    public function test_rematch_fills_missing_localities_and_respects_locked_fields(): void
    {
        $matches = $this->project(['address_line' => 'Near Iscon Circle, S G Highway, Ahmedabad']);
        $locked = $this->project(['address_line' => 'Near Iscon Circle, Ahmedabad', 'locked_fields' => ['locality_id']]);
        $nomatch = $this->project(['address_line' => 'Somewhere unknown']);
        $bopal = Locality::where('slug', 'bopal')->firstOrFail();
        $kept = $this->project(['address_line' => 'Iscon Circle', 'locality_id' => $bopal->id]);

        $this->actingAs($this->editor)->post(route('admin.localities.store'), [
            'city_id' => $this->ahmedabad->id, 'name' => 'Iscon', 'locality_type' => 'locality', 'aliases' => ['Iscon Circle'],
        ])->assertSessionHasNoErrors();
        $iscon = Locality::where('slug', 'iscon')->firstOrFail();

        $this->actingAs($this->editor)->get(route('admin.localities.index', ['city' => $this->ahmedabad->id]))
            ->assertInertia(fn ($page) => $page->where('unmatched', 2));

        $this->actingAs($this->editor)->post(route('admin.cities.rematch', $this->ahmedabad))
            ->assertSessionHas('success', fn ($m) => str_contains($m, 'Matched 1 project') && str_contains($m, '1 still'));

        $this->assertSame($iscon->id, $matches->fresh()->locality_id); // longest label wins: "iscon circle" over "s g highway"
        $this->assertNull($locked->fresh()->locality_id);
        $this->assertNull($nomatch->fresh()->locality_id);
        $this->assertSame($bopal->id, $kept->fresh()->locality_id);
    }

    public function test_archive_is_refused_while_published_then_archive_and_restore(): void
    {
        $manager = $this->staff('super_admin');
        $live = $this->project(['publish_state' => PublishState::Published]);

        $this->actingAs($manager)->post(route('admin.projects.archive', $live))
            ->assertSessionHasErrors('archive')->assertSessionHas('error');
        $this->assertNotSoftDeleted($live);

        $draft = $this->project();
        $this->actingAs($manager)->post(route('admin.projects.archive', $draft))->assertRedirect(route('admin.projects.index'));
        $this->assertSoftDeleted($draft);

        $this->actingAs($manager)->post(route('admin.projects.restore', $draft))->assertSessionHas('success');
        $this->assertNotSoftDeleted($draft);
        $this->assertDatabaseHas('audit_logs', ['action' => 'restored', 'auditable_id' => $draft->id]);
    }

    public function test_archive_requires_projects_manage_even_with_reference_manage(): void
    {
        $user = $this->staff('lead_manager');
        $user->givePermissionTo('reference.manage');
        $draft = $this->project();

        $this->actingAs($user)->get(route('admin.localities.index'))->assertOk();
        $this->actingAs($user)->post(route('admin.projects.archive', $draft))->assertForbidden();
        $this->assertNotSoftDeleted($draft);

        $this->actingAs($this->editor)->post(route('admin.projects.archive', $draft))->assertRedirect();
        $this->assertSoftDeleted($draft);
        $this->actingAs($user)->post(route('admin.projects.restore', $draft))->assertForbidden();
    }

    public function test_lead_manager_cannot_manage_master_data(): void
    {
        $manager = $this->staff('lead_manager');
        $bopal = Locality::where('slug', 'bopal')->firstOrFail();

        $this->actingAs($manager)->get(route('admin.localities.index'))->assertForbidden();
        $this->actingAs($manager)->get(route('admin.amenities.index'))->assertForbidden();
        $this->actingAs($manager)->post(route('admin.cities.store'), ['name' => 'X', 'state_id' => State::firstOrFail()->id])->assertForbidden();
        $this->actingAs($manager)->delete(route('admin.localities.destroy', $bopal))->assertForbidden();
        $this->actingAs($manager)->post(route('admin.cities.rematch', $this->ahmedabad))->assertForbidden();
        $this->actingAs($manager)->post(route('admin.projects.archive', $this->project()))->assertForbidden();
    }
}
