<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Developers\BrandMapper;
use App\Domain\Developers\BrandSuggester;
use App\Http\Controllers\Controller;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Groups of RERA promoters (usually one LLP per project) that share a website, email domain, phone,
 * developer-group name or people — confirmed as one builder brand in a single step.
 */
class BrandSuggestionController extends Controller
{
    public function index(Request $request, BrandSuggester $suggester): Response
    {
        $clusters = $suggester->clusters();
        $page = LengthAwarePaginator::resolveCurrentPage();

        return Inertia::render('admin/brand-suggestions/index', [
            'clusters' => new LengthAwarePaginator($clusters->forPage($page, 20)->values(), $clusters->count(), 20, $page, [
                'path' => $request->url(),
                'query' => $request->query(),
            ]),
            'unmapped' => DeveloperEntity::whereNull('developer_id')->count(),
            'developers' => Developer::orderBy('brand_name')->get(['id', 'brand_name'])->map(fn ($d) => ['id' => $d->id, 'brandName' => $d->brand_name]),
        ]);
    }

    public function store(Request $request, BrandMapper $mapper): RedirectResponse
    {
        $data = $request->validate([
            'entity_ids' => ['required', 'array', 'min:1', 'max:200'],
            'entity_ids.*' => ['integer', 'distinct', 'exists:developer_entities,id'],
            'developer_id' => ['nullable', 'integer', 'exists:developers,id', 'required_without:new_brand_name'],
            'new_brand_name' => ['nullable', 'string', 'min:2', 'max:200', 'required_without:developer_id'],
        ]);

        $developer = DB::transaction(function () use ($data, $request, $mapper) {
            $developer = isset($data['developer_id'])
                ? Developer::findOrFail($data['developer_id'])
                : $mapper->createBrand($data['new_brand_name'], $request->user());

            DeveloperEntity::whereIn('id', $data['entity_ids'])->get()
                ->each(fn (DeveloperEntity $entity) => $mapper->map($entity, $developer, $request->user()));

            return $developer;
        });

        $count = count($data['entity_ids']);

        return back()->with('success', "{$count} legal ".str('entity')->plural($count)." linked to {$developer->brand_name}.");
    }
}
