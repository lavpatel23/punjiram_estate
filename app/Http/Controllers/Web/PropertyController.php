<?php

namespace App\Http\Controllers\Web;

use App\Domain\Geo\CityContext;
use App\Domain\Projects\CategoryResolver;
use App\Domain\Projects\SearchQuery;
use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Http\Presenters\PublicPresenter;
use App\Models\City;
use App\Models\Developer;
use App\Models\Locality;
use App\Models\SearchLog;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** /properties (free search) and SEO category pages (/ahmedabad/3-bhk-apartments-in-science-city). */
class PropertyController extends Controller
{
    public function __construct(private SearchQuery $search, private CategoryResolver $categories, private CityContext $cities) {}

    public function index(Request $request): Response
    {
        $city = $this->cities->current($request->string('city')->value() ?: null) ?? abort(404);

        $locality = $request->filled('locality')
            ? Locality::where('city_id', $city->id)->where('slug', $request->string('locality')->value())->first()
            : null;

        $developer = $request->filled('developer')
            ? Developer::where('slug', $request->string('developer')->value())->where('publish_state', PublishState::Published)->first()
            : null;

        $filters = [
            'city_id' => $city->id,
            'locality_id' => $locality?->id,
            'developer_id' => $developer?->id,
            ...$this->validatedFilters($request),
        ];

        return $this->render($request, $city, $filters, [
            'heading' => $locality ? "Projects in {$locality->name}, {$city->name}" : "Projects in {$city->name}",
            'title' => $locality ? "New projects in {$locality->name}, {$city->name}" : "New RERA-registered projects in {$city->name}",
            'intro' => null,
            'metaDescription' => null,
            'noindex' => false,
            'crumbs' => [['label' => 'Properties', 'href' => null]],
            'canonical' => route('properties.index'),
            'isCategory' => false,
        ]);
    }

    public function category(Request $request, string $city, ?string $category = null): Response
    {
        $resolved = $this->categories->resolve($city, $category);
        abort_if($resolved === null, 404);

        // Landing on /gandhinagar switches the header to Gandhinagar.
        $this->cities->remember($resolved['city']);

        return $this->render($request, $resolved['city'], [...$resolved['filters'], ...$this->validatedFilters($request, only: ['sort'])], [
            'heading' => $resolved['heading'],
            'title' => $resolved['title'],
            'intro' => $resolved['intro'],
            'metaDescription' => $resolved['metaDescription'],
            'noindex' => $resolved['noindex'],
            'crumbs' => $resolved['crumbs'],
            'canonical' => url()->current(),
            'isCategory' => true,
        ]);
    }

    /** @return array<string, mixed> */
    private function validatedFilters(Request $request, ?array $only = null): array
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'bhk' => ['nullable', 'array', 'max:6'],
            'bhk.*' => ['numeric', 'between:1,10'],
            'type' => ['nullable', Rule::in(['residential', 'commercial', 'mixed_use', 'plotted', 'villa', 'township'])],
            'status' => ['nullable', Rule::in(['ready', 'under-construction', 'upcoming'])],
            'budget' => ['nullable', Rule::in(array_keys(SearchQuery::BUDGETS))],
            'possession' => ['nullable', 'integer', 'between:2020,2040'],
            'rera' => ['nullable', Rule::in(['no-extension', 'extended'])],
            'sort' => ['nullable', Rule::in(SearchQuery::SORTS)],
        ]);

        return $only ? array_intersect_key($data, array_flip($only)) : $data;
    }

    private function render(Request $request, City $city, array $filters, array $page): Response
    {
        $results = $this->search->build($filters)
            ->with(PublicPresenter::CARD_WITH)
            ->paginate(12)
            ->withQueryString();

        $localityCounts = SearchQuery::visible()->where('projects.city_id', $city->id)->whereNotNull('projects.locality_id')
            ->selectRaw('projects.locality_id, count(*) as aggregate')->groupBy('projects.locality_id')->pluck('aggregate', 'locality_id');

        if ($request->filled('q') || $request->filled('bhk')) {
            SearchLog::create([
                'user_id' => $request->user()?->id,
                'session_id' => $request->session()->getId(),
                'search_type' => 'project',
                'query_text' => $request->string('q')->value() ?: null,
                'filters' => array_filter($filters),
                'results_count' => $results->total(),
            ]);
        }

        return Inertia::render('public/properties', [
            'page' => $page,
            'city' => ['name' => $city->name, 'slug' => $city->slug],
            'filters' => [
                'q' => $filters['q'] ?? '',
                // From the query string on /properties, or from the URL on category pages.
                'locality' => isset($filters['locality_id']) ? (string) Locality::whereKey($filters['locality_id'])->value('slug') : '',
                'developer' => isset($filters['developer_id']) ? (string) Developer::whereKey($filters['developer_id'])->value('slug') : '',
                'bhk' => array_map('floatval', (array) ($filters['bhk'] ?? [])),
                'type' => $filters['type'] ?? '',
                'status' => $filters['status'] ?? '',
                'budget' => $filters['budget'] ?? '',
                'possession' => (string) ($filters['possession'] ?? ''),
                'rera' => $filters['rera'] ?? '',
                'sort' => $filters['sort'] ?? 'relevance',
            ],
            'options' => [
                // Areas with how many published projects each has, so the picker can show it.
                'localities' => Locality::where('city_id', $city->id)->where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug'])
                    ->map(fn (Locality $l) => ['name' => $l->name, 'slug' => $l->slug, 'count' => (int) ($localityCounts[$l->id] ?? 0)])->values(),
                'developers' => Developer::where('publish_state', PublishState::Published)->orderBy('brand_name')->get(['brand_name', 'slug']),
                'budgets' => array_keys(SearchQuery::BUDGETS),
            ],
            'results' => [
                'data' => PublicPresenter::projectCards($results->getCollection()),
                'links' => $results->linkCollection(),
                'current_page' => $results->currentPage(),
                'last_page' => $results->lastPage(),
                'from' => $results->firstItem(),
                'to' => $results->lastItem(),
                'total' => $results->total(),
            ],
        ]);
    }
}
