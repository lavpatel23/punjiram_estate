<?php

namespace Tests\Feature\Admin;

use App\Models\CategoryPage;
use App\Models\City;
use App\Models\Locality;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Categories & SEO: admin copy replaces the generated heading, intro and meta on a category page. */
class CategorySeoTest extends TestCase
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

    public function test_screen_lists_every_category_url_the_site_serves(): void
    {
        $this->actingAs($this->editor)->get(route('admin.categories.index'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('admin/categories/index')
                ->where('city.slug', 'ahmedabad')
                ->where('pages.0.path', '/ahmedabad') // the city page itself
                ->where('pages.0.copy', null)
                ->where('orphans', []));

        $paths = collect($this->inertiaProps(route('admin.categories.index'))['pages'])->pluck('path');
        $this->assertContains('/ahmedabad/bopal', $paths);
        $this->assertContains('/ahmedabad/3-bhk-apartments', $paths);
        $this->assertContains('/ahmedabad/under-construction-projects', $paths);
        $this->assertContains('/ahmedabad/projects-under-50-lakh', $paths);
    }

    public function test_copy_is_refused_for_a_url_the_resolver_does_not_serve(): void
    {
        $this->actingAs($this->editor)->post(route('admin.categories.store'), [
            'city_id' => $this->ahmedabad->id,
            'slug' => 'cheap-flats-near-me',
            'heading' => 'Cheap flats',
        ])->assertSessionHasErrors('slug');

        $this->assertDatabaseCount('category_pages', 0);
    }

    public function test_published_copy_replaces_the_generated_heading_intro_and_meta(): void
    {
        $this->actingAs($this->editor)->post(route('admin.categories.store'), [
            'city_id' => $this->ahmedabad->id,
            'slug' => 'bopal',
            'heading' => 'Projects in Bopal, Ahmedabad',
            'meta_title' => 'New projects in Bopal — RERA registered',
            'meta_description' => 'Every Bopal project on PUNJIRAM is registered with GujRERA and reviewed by our team.',
            'intro' => 'Bopal sits on the western edge of Ahmedabad.',
            'is_indexed' => true,
            'is_published' => true,
        ])->assertSessionHasNoErrors();

        $this->get('/ahmedabad/bopal')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('public/properties')
                ->where('page.heading', 'Projects in Bopal, Ahmedabad')
                ->where('page.title', 'New projects in Bopal — RERA registered')
                ->where('page.intro', 'Bopal sits on the western edge of Ahmedabad.')
                ->where('page.metaDescription', 'Every Bopal project on PUNJIRAM is registered with GujRERA and reviewed by our team.')
                ->where('page.noindex', false));
    }

    public function test_draft_copy_and_noindex_are_respected(): void
    {
        $copy = CategoryPage::create([
            'city_id' => $this->ahmedabad->id,
            'slug' => 'bopal',
            'heading' => 'Draft heading',
            'is_published' => false,
        ]);

        $this->get('/ahmedabad/bopal')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('page.heading', 'New projects in Bopal, Ahmedabad'));

        $this->actingAs($this->editor)->put(route('admin.categories.update', $copy), [
            'slug' => 'bopal', 'heading' => 'Draft heading', 'is_published' => true, 'is_indexed' => false,
        ])->assertSessionHasNoErrors();

        $this->get('/ahmedabad/bopal')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('page.heading', 'Draft heading')->where('page.noindex', true));

        $this->get(route('sitemap'))->assertOk()->assertDontSee('/ahmedabad/bopal</loc>', false);
    }

    public function test_copy_whose_locality_was_deactivated_is_listed_as_an_orphan(): void
    {
        CategoryPage::create(['city_id' => $this->ahmedabad->id, 'slug' => 'bopal', 'heading' => 'Bopal', 'is_published' => true]);
        Locality::where('city_id', $this->ahmedabad->id)->where('slug', 'bopal')->update(['is_active' => false]);

        $this->actingAs($this->editor)->get(route('admin.categories.index'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('orphans.0.path', '/ahmedabad/bopal'));
    }

    public function test_copy_can_be_removed_and_the_page_falls_back(): void
    {
        $copy = CategoryPage::create(['city_id' => $this->ahmedabad->id, 'slug' => 'bopal', 'heading' => 'Bopal homes', 'is_published' => true]);

        $this->actingAs($this->editor)->delete(route('admin.categories.destroy', $copy))->assertSessionHas('success');
        $this->assertDatabaseCount('category_pages', 0);

        $this->get('/ahmedabad/bopal')->assertInertia(fn (Assert $page) => $page->where('page.heading', 'New projects in Bopal, Ahmedabad'));
    }

    public function test_only_staff_with_categories_manage_can_edit(): void
    {
        $this->actingAs($this->staff('lead_manager'))->get(route('admin.categories.index'))->assertForbidden();
    }

    /** @return array<string, mixed> */
    private function inertiaProps(string $url): array
    {
        $props = [];
        $this->actingAs($this->editor)->get($url)->assertInertia(function (Assert $page) use (&$props) {
            $props = $page->toArray()['props'];
        });

        return $props;
    }
}
