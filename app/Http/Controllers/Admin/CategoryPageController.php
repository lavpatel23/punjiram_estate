<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Projects\CategoryResolver;
use App\Http\Controllers\Controller;
use App\Models\CategoryPage;
use App\Models\City;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Categories & SEO (requirements §3 "Categories and SEO"). The URLs themselves come from
 * CategoryResolver; a row here only replaces the generated heading, intro and meta tags,
 * so copy can never create a page that has no listings behind it.
 */
class CategoryPageController extends Controller
{
    public function __construct(private CategoryResolver $resolver) {}

    public function index(Request $request): Response
    {
        $cities = City::orderBy('name')->get(['id', 'name', 'slug']);
        $city = $cities->firstWhere('id', $request->integer('city')) ?? $cities->first();

        $copy = $city
            ? CategoryPage::where('city_id', $city->id)->with('updatedBy:id,name')->get()->keyBy('slug')
            : collect();

        return Inertia::render('admin/categories/index', [
            'cities' => $cities->map(fn (City $c) => ['id' => $c->id, 'name' => $c->name, 'slug' => $c->slug]),
            'city' => $city ? ['id' => $city->id, 'name' => $city->name, 'slug' => $city->slug] : null,
            'pages' => $city ? collect($this->resolver->suggestions($city))->map(function (array $page) use ($city, $copy) {
                $row = $copy->get($page['slug']);

                return [
                    'slug' => $page['slug'],
                    'label' => $page['label'],
                    'path' => '/'.trim("{$city->slug}/{$page['slug']}", '/'),
                    'copy' => $row ? [
                        'id' => $row->id,
                        'heading' => $row->heading,
                        'metaTitle' => $row->meta_title,
                        'metaDescription' => $row->meta_description,
                        'intro' => $row->intro,
                        'isIndexed' => $row->is_indexed,
                        'isPublished' => $row->is_published,
                        'updatedBy' => $row->updatedBy?->name,
                        'updatedAt' => $row->updated_at?->toIso8601String(),
                    ] : null,
                ];
            })->values() : [],
            // Copy written for a URL the resolver no longer serves (a locality was renamed or deactivated).
            'orphans' => $copy->reject(fn (CategoryPage $row) => $city && $this->resolves($city, $row->slug))
                ->map(fn (CategoryPage $row) => ['id' => $row->id, 'path' => '/'.trim("{$city?->slug}/{$row->slug}", '/'), 'isPublished' => $row->is_published])
                ->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $city = City::findOrFail($data['city_id']);

        if (! $this->resolves($city, $data['slug'])) {
            throw ValidationException::withMessages(['slug' => "/{$city->slug}/{$data['slug']} is not a category page PUNJIRAM serves."]);
        }

        CategoryPage::create([...$data, 'updated_by' => $request->user()->id]);

        return back()->with('success', 'Category copy saved.');
    }

    public function update(Request $request, CategoryPage $category): RedirectResponse
    {
        $category->update([...$this->validated($request, $category), 'updated_by' => $request->user()->id]);

        return back()->with('success', 'Category copy saved.');
    }

    public function destroy(CategoryPage $category): RedirectResponse
    {
        $category->delete();

        return back()->with('success', 'Category copy removed — the page falls back to the generated text.');
    }

    /** @return array<string, mixed> */
    private function validated(Request $request, ?CategoryPage $category = null): array
    {
        foreach (['heading', 'meta_title', 'meta_description', 'intro'] as $field) {
            $request->merge([$field => trim((string) $request->input($field)) ?: null]);
        }

        $data = $request->validate([
            'city_id' => [$category ? 'nullable' : 'required', Rule::exists('cities', 'id')],
            'slug' => [
                'present', 'string', 'max:180', 'regex:/^[a-z0-9-]*$/',
                Rule::unique('category_pages', 'slug')
                    ->where('city_id', $category->city_id ?? (int) $request->input('city_id'))
                    ->ignore($category),
            ],
            'heading' => ['nullable', 'string', 'max:200'],
            'meta_title' => ['nullable', 'string', 'max:200'],
            'meta_description' => ['nullable', 'string', 'max:300'],
            'intro' => ['nullable', 'string', 'max:2000'],
            'is_indexed' => ['boolean'],
            'is_published' => ['boolean'],
        ], [
            'slug.unique' => 'This category already has copy — edit it instead.',
            'slug.regex' => 'Use the URL part after the city, e.g. 3-bhk-apartments-in-science-city.',
        ]);

        unset($data['city_id']);

        return $category ? [...$data, 'city_id' => $category->city_id] : [...$data, 'city_id' => (int) $request->input('city_id')];
    }

    private function resolves(City $city, string $slug): bool
    {
        return $this->resolver->resolve($city->slug, $slug === '' ? null : $slug) !== null;
    }
}
