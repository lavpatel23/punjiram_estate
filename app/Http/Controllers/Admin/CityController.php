<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/** Cities (master data). Listed on the localities screen; a city in use is deactivated, never deleted. */
class CityController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $city = City::create([...$data, 'slug' => $this->uniqueSlug($data['slug'] ?? null, $data['name'])]);

        return to_route('admin.localities.index', ['city' => $city->id])->with('success', "{$city->name} added. Add its localities next.");
    }

    public function update(Request $request, City $city): RedirectResponse
    {
        $data = $this->validated($request, $city);
        $city->update([...$data, 'slug' => $this->uniqueSlug($data['slug'] ?? null, $data['name'], $city)]);

        return back()->with('success', "{$city->name} saved.");
    }

    public function destroy(City $city): RedirectResponse
    {
        if ($usage = $this->usage($city)) {
            return back()->with('error', "{$city->name} can't be deleted — it is used by {$usage}. Deactivate it instead.");
        }

        $city->delete();

        return to_route('admin.localities.index')->with('success', "{$city->name} deleted.");
    }

    /** @return array<string, mixed> */
    private function validated(Request $request, ?City $city = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:120', 'alpha_dash:ascii', Rule::unique('cities', 'slug')->ignore($city)],
            'state_id' => ['required', 'integer', Rule::exists('states', 'id')],
            'district_id' => ['nullable', 'integer', Rule::exists('districts', 'id')->where('state_id', $request->integer('state_id'))],
            'tier' => ['nullable', 'integer', Rule::in([1, 2, 3])],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'is_active' => ['boolean'],
        ]);
    }

    private function uniqueSlug(?string $wanted, string $name, ?City $city = null): string
    {
        $base = Str::slug($wanted ?: $name) ?: 'city';
        $slug = $base;

        for ($i = 2; City::where('slug', $slug)->when($city, fn ($q) => $q->whereKeyNot($city->id))->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }

    /** Human summary of the rows that reference the city, or null when nothing does. */
    private function usage(City $city): ?string
    {
        $counts = array_filter([
            'project' => Project::withTrashed()->where('city_id', $city->id)->count(),
            'locality' => $city->localities()->count(),
            'address' => $city->addresses()->count(),
            'developer' => $city->developers()->withTrashed()->count(),
            'professional' => $city->professionals()->count(),
            'court' => $city->courts()->count(),
        ]);

        return $counts ? collect($counts)->map(fn (int $n, string $what) => $n.' '.Str::plural($what, $n))->join(', ', ' and ') : null;
    }
}
