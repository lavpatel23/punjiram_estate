<?php

namespace App\Http\Controllers\Web;

use App\Domain\Geo\CityContext;
use App\Domain\Projects\SearchQuery;
use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Http\Presenters\PublicPresenter;
use App\Models\City;
use App\Models\Developer;
use App\Models\Project;
use App\Models\ReraRegistration;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __construct(private CityContext $cities) {}

    public function __invoke(Request $request): Response
    {
        $city = ($current = $this->cities->current())
            ? City::whereKey($current->id)->with(['localities' => fn ($q) => $q->where('is_active', true)->orderBy('name')])->first()
            : null;

        $listingCounts = $city
            ? SearchQuery::visible()->where('projects.city_id', $city->id)->whereNotNull('projects.locality_id')
                ->selectRaw('projects.locality_id, count(*) as aggregate')->groupBy('projects.locality_id')->pluck('aggregate', 'locality_id')
            : collect();

        return Inertia::render('public/home', [
            'city' => $city ? [
                'name' => $city->name,
                'slug' => $city->slug,
                'localities' => $city->localities->map(fn ($l) => ['name' => $l->name, 'slug' => $l->slug, 'count' => (int) ($listingCounts[$l->id] ?? 0)])->values(),
            ] : null,
            'stats' => [
                'projects' => SearchQuery::visible()->when($city, fn ($q) => $q->where('projects.city_id', $city->id))->count(),
                'developers' => Developer::where('publish_state', PublishState::Published)->count(),
                // Registrations we track from GujRERA (published or still in review) — the scale behind the listings.
                'reraTracked' => ReraRegistration::count(),
                'cities' => City::where('is_active', true)->orderBy('name')->pluck('name'),
            ],
            'featuredDevelopers' => Developer::where('publish_state', PublishState::Published)
                ->with(['stats', 'media'])->orderByDesc('is_featured')->orderByDesc('published_at')->limit(4)->get()
                ->map(fn (Developer $d) => [...PublicPresenter::developerStrip($d), 'shortDescription' => $d->short_description])->values(),
            // What the hero search box offers while the visitor types: areas, projects and builders.
            'suggestions' => fn () => $this->suggestions($request, $city),
            'latestProjects' => PublicPresenter::projectCards(
                SearchQuery::visible()->when($city, fn ($q) => $q->where('projects.city_id', $city->id))
                    ->with(PublicPresenter::CARD_WITH)->orderByDesc('projects.is_featured')->orderByDesc('projects.published_at')->limit(6)->get()
            ),
        ]);
    }

    /**
     * Matches for the hero search, kept to a handful per group. Projects and builders are far too
     * many to ship with the page, so they arrive on a partial reload as the visitor types.
     *
     * @return array{projects: list<array<string, string>>, developers: list<array<string, string>>}
     */
    private function suggestions(Request $request, ?City $city): array
    {
        $search = trim($request->string('q')->value());

        if (mb_strlen($search) < 2) {
            return ['projects' => [], 'developers' => []];
        }

        $projects = SearchQuery::visible()
            ->when($city, fn ($q) => $q->where('projects.city_id', $city->id))
            ->where('projects.name', 'ilike', "%{$search}%")
            ->with(['locality:id,name', 'city:id,name', 'developer:id,brand_name'])
            ->orderBy('projects.name')
            ->limit(5)
            ->get()
            ->map(fn (Project $p) => [
                'label' => $p->name,
                'hint' => collect([$p->developer?->brand_name, $p->locality?->name ?? $p->city?->name])->filter()->implode(' · '),
                'href' => route('projects.show', $p->slug),
            ])->all();

        $developers = Developer::where('publish_state', PublishState::Published)
            ->where('brand_name', 'ilike', "%{$search}%")
            ->withCount(['projects' => fn ($q) => $q->where('publish_state', PublishState::Published)])
            ->orderBy('brand_name')
            ->limit(5)
            ->get()
            ->map(fn (Developer $d) => [
                'label' => $d->brand_name,
                'hint' => $d->projects_count === 1 ? '1 project' : "{$d->projects_count} projects",
                'href' => route('developers.show', $d->slug),
            ])->all();

        return ['projects' => $projects, 'developers' => $developers];
    }
}
