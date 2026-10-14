<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Amenity;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Amenity catalogue. portal_label maps a GujRERA "common amenities" label onto an amenity. */
class AmenityController extends Controller
{
    public const CATEGORIES = ['lifestyle', 'sports', 'kids', 'wellness', 'security', 'infrastructure', 'convenience', 'green', 'other'];

    public function index(): Response
    {
        $usage = DB::table('project_amenities')->select('amenity_id', DB::raw('count(*) as n'))->groupBy('amenity_id')->pluck('n', 'amenity_id');

        return Inertia::render('admin/amenities/index', [
            'amenities' => Amenity::orderBy('category')->orderBy('sort_order')->orderBy('name')->get()->map(fn (Amenity $a) => [
                'id' => $a->id,
                'name' => $a->name,
                'slug' => $a->slug,
                'category' => $a->category,
                'icon' => $a->icon,
                'portalLabel' => $a->portal_label,
                'sortOrder' => $a->sort_order,
                'projects' => (int) ($usage[$a->id] ?? 0),
            ]),
            'categories' => self::CATEGORIES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $amenity = Amenity::create([...$data, 'slug' => $this->uniqueSlug($data['slug'] ?? null, $data['name']), 'sort_order' => $data['sort_order'] ?? 0]);

        return back()->with('success', "{$amenity->name} added.");
    }

    public function update(Request $request, Amenity $amenity): RedirectResponse
    {
        $data = $this->validated($request, $amenity);
        $amenity->update([...$data, 'slug' => $this->uniqueSlug($data['slug'] ?? null, $data['name'], $amenity), 'sort_order' => $data['sort_order'] ?? 0]);

        return back()->with('success', "{$amenity->name} saved.");
    }

    public function destroy(Amenity $amenity): RedirectResponse
    {
        $used = DB::table('project_amenities')->where('amenity_id', $amenity->id)->count();

        if ($used) {
            return back()->with('error', "{$amenity->name} can't be deleted — {$used} ".Str::plural('project', $used).' list it.');
        }

        $amenity->delete();

        return back()->with('success', "{$amenity->name} deleted.");
    }

    /** @return array<string, mixed> */
    private function validated(Request $request, ?Amenity $amenity = null): array
    {
        $request->merge([
            'portal_label' => trim((string) $request->input('portal_label')) ?: null,
            'icon' => trim((string) $request->input('icon')) ?: null,
        ]);

        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:120', 'alpha_dash:ascii', Rule::unique('amenities', 'slug')->ignore($amenity)],
            'category' => ['required', Rule::in(self::CATEGORIES)],
            'icon' => ['nullable', 'string', 'max:60', 'regex:/^[a-z0-9-]+$/'],
            'portal_label' => ['nullable', 'string', 'max:100', Rule::unique('amenities', 'portal_label')->ignore($amenity)],
            'sort_order' => ['nullable', 'integer', 'between:0,32767'],
        ], [
            'portal_label.unique' => 'Another amenity already maps this GujRERA label.',
            'icon.regex' => 'Use a Lucide icon name in kebab-case, e.g. "dumbbell".',
        ]);
    }

    private function uniqueSlug(?string $wanted, string $name, ?Amenity $amenity = null): string
    {
        $base = Str::slug($wanted ?: $name) ?: 'amenity';
        $slug = $base;

        for ($i = 2; Amenity::where('slug', $slug)->when($amenity, fn ($q) => $q->whereKeyNot($amenity->id))->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
