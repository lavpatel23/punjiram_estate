<?php

namespace Tests\Feature\Web;

use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ReraImporter;
use App\Models\Developer;
use App\Models\Project;
use Database\Seeders\DemoContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Stage 3: the buyer-facing site, on the two demo projects published through the real admin services. */
class PublicSiteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->seedBasics();
        $this->staff('super_admin');
        $this->seed(DemoContentSeeder::class);
        auth()->logout();
    }

    public function test_home_shows_reviewed_projects_and_developers(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('public/home')
            ->where('stats.projects', 2)
            ->has('latestProjects', 2)
            ->has('featuredDevelopers', 1)
            ->where('latestProjects.0.developer.name', 'Shivalik Group'));
    }

    public function test_property_search_filters(): void
    {
        $names = fn (array $query) => collect($this->get(route('properties.index', $query))->assertOk()->inertiaProps('results.data'))->pluck('name')->sort()->values()->all();

        $this->assertSame(['Shivalik Residences', 'Shivalik Sharda Parkview 2'], $names([]));
        $this->assertSame(['Shivalik Residences'], $names(['bhk' => [4]]));
        $this->assertSame(['Shivalik Sharda Parkview 2'], $names(['locality' => 'sanand']));
        $this->assertSame(['Shivalik Sharda Parkview 2'], $names(['status' => 'ready']));
        $this->assertSame(['Shivalik Residences'], $names(['status' => 'under-construction']));
        $this->assertSame(['Shivalik Sharda Parkview 2'], $names(['q' => 'parkview']));
        $this->assertSame(['Shivalik Residences'], $names(['q' => 'RAA00645']));
        $this->assertSame(['Shivalik Residences', 'Shivalik Sharda Parkview 2'], $names(['developer' => 'shivalik-group']));
        $this->assertSame([], $names(['budget' => 'under-50-lakh']), 'price-on-request projects are not matched to a budget');
        $this->assertSame(['Shivalik Sharda Parkview 2'], $names(['rera' => 'extended']));

        $this->get(route('properties.index', ['status' => 'nonsense']))->assertSessionHasErrors('status');
    }

    public function test_every_card_shows_the_builder_and_track_record(): void
    {
        $this->get(route('properties.index'))->assertInertia(fn (Assert $page) => $page
            ->has('results.data.0.developer.stats')
            ->has('results.data.0.rera.number')
            ->where('results.data.0.developer.slug', 'shivalik-group'));
    }

    public function test_category_pages(): void
    {
        $count = fn (string $url) => $this->get($url)->assertOk()->inertiaProps('results.total');

        $this->assertSame(2, $count('/ahmedabad'));
        $this->assertSame(1, $count('/ahmedabad/shahibaug'));
        $this->assertSame(1, $count('/ahmedabad/4-bhk-apartments-in-shahibaug'));
        $this->assertSame(1, $count('/ahmedabad/4-bhk-apartments'));
        $this->assertSame(1, $count('/ahmedabad/ready-to-move-projects'));
        $this->assertSame(1, $count('/ahmedabad/under-construction-projects-in-shahibaug'));
        $this->assertSame(1, $count('/ahmedabad/mixed-use-projects'));
        $this->assertSame(2, $count('/ahmedabad/projects-by-shivalik-group'));
        $this->assertSame(0, $count('/ahmedabad/science-city'));

        $this->get('/ahmedabad/4-bhk-apartments-in-shahibaug')->assertInertia(fn (Assert $page) => $page
            ->where('page.heading', '4 BHK apartments in Shahibaug, Ahmedabad')
            ->where('filters.locality', 'shahibaug'));

        $this->get('/ahmedabad/not-a-category')->assertNotFound();
        $this->get('/surat')->assertNotFound();
    }

    public function test_project_page(): void
    {
        $this->get(route('projects.show', 'shivalik-residences'))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('public/project')
            ->where('rera.registeredOn', '2017-11-09')
            ->where('rera.originalCompletion', '2018-10-30')
            ->where('rera.source.url', 'https://gujrera.gujarat.gov.in/#/project-preview?id=NTcz')
            ->has('construction.blocks', 2)
            ->has('approvals', 10)
            ->has('team', 3)
            ->where('project.developer.name', 'Shivalik Group')
            ->has('similar', 1));
    }

    public function test_project_page_shows_units_booked_as_declared_on_rera(): void
    {
        $this->get(route('projects.show', 'shivalik-sharda-parkview-2'))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('booking.asOf', '2024-04-20')
            ->where('booking.total', 721)
            ->where('booking.booked', 616)
            ->has('booking.byType', 2)
            ->has('booking.byBlock', 4));
    }

    public function test_drafts_and_hidden_developers_are_never_public(): void
    {
        Project::where('slug', 'shivalik-residences')->update(['publish_state' => 'draft']);
        $this->get(route('projects.show', 'shivalik-residences'))->assertNotFound();

        Developer::where('slug', 'shivalik-group')->update(['publish_state' => 'unpublished']);
        $this->get(route('projects.show', 'shivalik-sharda-parkview-2'))->assertNotFound();
        $this->get(route('developers.show', 'shivalik-group'))->assertNotFound();
        $this->get(route('properties.index'))->assertInertia(fn (Assert $page) => $page->where('results.total', 0));
    }

    public function test_developer_profile_rolls_up_entities_and_people(): void
    {
        $this->get(route('developers.show', 'shivalik-group'))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('public/developer')
            ->has('entities', 2)
            ->has('projects', 2)
            ->has('verification', 8)
            ->where('developer.stats.total', 2)
            ->where('people', fn ($people) => collect($people)->where('name', 'Taral Satishkumar Shah')->count() === 1
                && count(collect($people)->firstWhere('name', 'Taral Satishkumar Shah')['entities']) === 2));
    }

    public function test_public_pages_never_expose_restricted_data(): void
    {
        foreach ([route('developers.show', 'shivalik-group'), route('projects.show', 'shivalik-sharda-parkview-2'), route('properties.index')] as $url) {
            $html = $this->get($url)->assertOk()->getContent();

            $this->assertStringNotContainsString('AAACZ0000Z', $html, 'company PAN');
            $this->assertStringNotContainsString('pan_', $html);
            $this->assertStringNotContainsString('000011112222', $html, 'escrow account');
            $this->assertStringNotContainsString('designated_account', $html);
            $this->assertStringNotContainsString('example.test', $html, 'personal contact data');
            $this->assertStringNotContainsString('vdms', $html, 'RERA file links');
        }
    }

    public function test_rera_search(): void
    {
        $this->get(route('rera.search', ['number' => ' pr/gj/ahmedabad/ahmedabad city/auda/raa00645/091117 ']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('result.projectName', 'Shivalik Residences')->where('result.projectSlug', 'shivalik-residences'));

        $this->get(route('rera.search', ['number' => 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA00645/091118']))
            ->assertInertia(fn (Assert $page) => $page->where('result', null)->has('suggestions', 1));

        // Imported but not yet reviewed → not shown.
        $payload = json_decode(file_get_contents(base_path('tests/Fixtures/rera/gujrera/shivalik-residences.json')), true);
        $payload['registrationNo'] = 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA99999/010125';
        $payload['projectId'] = 99999;
        app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload);

        $this->get(route('rera.search', ['number' => 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA99999/010125']))
            ->assertInertia(fn (Assert $page) => $page->where('result', null)->where('searched', true));
    }

    public function test_developer_directory_and_static_pages(): void
    {
        $this->get(route('developers.index'))->assertOk()->assertInertia(fn (Assert $page) => $page->where('developers.total', 1));
        $this->get(route('developers.index', ['q' => 'nobody']))->assertInertia(fn (Assert $page) => $page->where('developers.total', 0));

        foreach (['about', 'how-we-verify', 'methodology', 'privacy', 'terms'] as $p) {
            $this->get(route('pages.show', $p))->assertOk();
        }
        $this->get('/pages/secret')->assertNotFound();
    }

    public function test_sitemap_lists_only_public_pages(): void
    {
        Project::where('slug', 'shivalik-residences')->update(['publish_state' => 'draft']);

        $xml = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml')->getContent();

        $this->assertStringContainsString('/projects/shivalik-sharda-parkview-2', $xml);
        $this->assertStringContainsString('/developers/shivalik-group', $xml);
        $this->assertStringContainsString('/ahmedabad/sanand', $xml);
        $this->assertStringNotContainsString('/projects/shivalik-residences', $xml);
        $this->assertStringNotContainsString('/ahmedabad/science-city', $xml, 'empty locality pages are left out');
    }
}
