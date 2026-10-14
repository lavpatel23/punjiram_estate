<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Projects\DraftProjectFactory;
use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\District;
use App\Models\Locality;
use App\Models\Project;
use App\Models\State;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Cities and their localities on one screen. Locality aliases are the spellings found in RERA
 * addresses; "Re-match" fills projects.locality_id for a city's projects that have none yet.
 */
class LocalityController extends Controller
{
    public const TYPES = ['micro_market', 'locality', 'village', 'tp_scheme', 'other'];

    public function index(Request $request): Response
    {
        $cities = City::query()
            ->withCount(['localities', 'projects'])
            ->orderByDesc('is_active')->orderBy('name')
            ->get();

        $city = $cities->firstWhere('id', $request->integer('city')) ?? $cities->first();
        $status = $request->string('status')->toString();
        $q = trim($request->string('q')->toString());

        $localities = $city
            ? Locality::query()
                ->where('city_id', $city->id)
                ->with('parent:id,name')
                ->withCount('projects')
                ->when($status === 'active', fn ($query) => $query->where('is_active', true))
                ->when($status === 'inactive', fn ($query) => $query->where('is_active', false))
                ->when($q !== '', fn ($query) => $query->where(fn ($w) => $w
                    ->where('name', 'ilike', '%'.$q.'%')
                    ->orWhereRaw('aliases::text ilike ?', ['%'.$q.'%'])
                    ->orWhere('pincode', 'like', $q.'%')))
                ->orderBy('name')
                ->paginate(50)
                ->withQueryString()
                ->through(fn (Locality $l) => [
                    'id' => $l->id,
                    'name' => $l->name,
                    'slug' => $l->slug,
                    'type' => $l->locality_type,
                    'aliases' => $l->aliases ?? [],
                    'pincode' => $l->pincode,
                    'latitude' => $l->latitude,
                    'longitude' => $l->longitude,
                    'parentId' => $l->parent_id,
                    'parent' => $l->parent?->name,
                    'isActive' => $l->is_active,
                    'projects' => $l->projects_count,
                ])
            : null;

        return Inertia::render('admin/localities/index', [
            'cities' => $cities->map(fn (City $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'slug' => $c->slug,
                'stateId' => $c->state_id,
                'districtId' => $c->district_id,
                'tier' => $c->tier,
                'latitude' => $c->latitude,
                'longitude' => $c->longitude,
                'isActive' => $c->is_active,
                'localities' => $c->localities_count,
                'projects' => $c->projects_count,
            ]),
            'city' => $city?->id,
            'localities' => $localities,
            'unmatched' => $city ? $this->unmatched($city)->count() : 0,
            'parents' => $city ? Locality::where('city_id', $city->id)->orderBy('name')->get(['id', 'name']) : [],
            'states' => State::orderBy('name')->get(['id', 'name']),
            'districts' => District::orderBy('name')->get(['id', 'state_id', 'name']),
            'types' => self::TYPES,
            'filters' => ['q' => $q, 'status' => $status],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $city = City::findOrFail($data['city_id']);
        $locality = Locality::create([...$data, 'slug' => $this->uniqueSlug($city, $data['slug'] ?? null, $data['name'])]);

        return back()->with('success', "{$locality->name} added to {$city->name}.");
    }

    public function update(Request $request, Locality $locality): RedirectResponse
    {
        $data = $this->validated($request, $locality);
        $locality->update([...$data, 'slug' => $this->uniqueSlug($locality->city, $data['slug'] ?? null, $data['name'], $locality)]);

        return back()->with('success', "{$locality->name} saved.");
    }

    public function destroy(Locality $locality): RedirectResponse
    {
        $counts = array_filter([
            'project' => Project::withTrashed()->where('locality_id', $locality->id)->count(),
            'address' => $locality->addresses()->count(),
            'sub-locality' => $locality->localities()->count(),
        ]);

        if ($counts) {
            $usage = collect($counts)->map(fn (int $n, string $what) => $n.' '.Str::plural($what, $n))->join(', ', ' and ');

            return back()->with('error', "{$locality->name} can't be deleted — it is used by {$usage}. Deactivate it instead.");
        }

        $locality->delete();

        return back()->with('success', "{$locality->name} deleted.");
    }

    /** Fills locality_id for the city's projects without one, matching the address against names and aliases. */
    public function rematch(City $city, DraftProjectFactory $factory): RedirectResponse
    {
        $matched = 0;
        $cache = [];

        $this->unmatched($city)->whereNotNull('address_line')->chunkById(500, function ($projects) use ($city, $factory, &$matched, &$cache) {
            DB::transaction(function () use ($projects, $city, $factory, &$matched, &$cache) {
                foreach ($projects as $project) {
                    $key = $project->address_line;
                    $localityId = array_key_exists($key, $cache) ? $cache[$key] : ($cache[$key] = $factory->locality($city, $key)?->id);

                    if ($localityId) {
                        $project->locality_id = $localityId;
                        $project->save();
                        $matched++;
                    }
                }
            });
        });

        $left = $this->unmatched($city)->count();

        return back()->with('success', $matched
            ? "Matched {$matched} ".Str::plural('project', $matched)." in {$city->name} to a locality. {$left} still without one."
            : "No new matches in {$city->name} — {$left} ".Str::plural('project', $left).' still without a locality. Try adding aliases.');
    }

    /** Projects of the city without a locality whose locality has not been locked by an admin. */
    private function unmatched(City $city): Builder
    {
        return Project::query()
            ->where('city_id', $city->id)
            ->whereNull('locality_id')
            ->whereRaw("not (coalesce(locked_fields, '[]'::jsonb) @> '[\"locality_id\"]'::jsonb)");
    }

    /** @return array<string, mixed> */
    private function validated(Request $request, ?Locality $locality = null): array
    {
        $request->merge(['aliases' => $this->cleanAliases($request->input('aliases'))]);
        $cityId = $locality?->city_id ?? $request->integer('city_id');

        $data = $request->validate([
            ...($locality ? [] : ['city_id' => ['required', 'integer', Rule::exists('cities', 'id')]]),
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140', 'alpha_dash:ascii', Rule::unique('localities', 'slug')->where('city_id', $cityId)->ignore($locality)],
            'locality_type' => ['required', Rule::in(self::TYPES)],
            'parent_id' => ['nullable', 'integer', Rule::exists('localities', 'id')->where('city_id', $cityId), Rule::notIn(array_filter([$locality?->id]))],
            'aliases' => ['array', 'max:30'],
            'aliases.*' => ['string', 'max:120'],
            'pincode' => ['nullable', 'digits:6'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'is_active' => ['boolean'],
        ]);

        return $data;
    }

    /** Accepts a list or a comma-separated string; trims, drops blanks and case-insensitive duplicates. */
    private function cleanAliases(mixed $aliases): array
    {
        $list = is_array($aliases) ? $aliases : explode(',', (string) $aliases);
        $seen = [];

        foreach ($list as $alias) {
            $alias = trim(preg_replace('/\s+/', ' ', (string) $alias));

            if ($alias !== '' && ! isset($seen[Str::lower($alias)])) {
                $seen[Str::lower($alias)] = $alias;
            }
        }

        return array_values($seen);
    }

    private function uniqueSlug(City $city, ?string $wanted, string $name, ?Locality $locality = null): string
    {
        $base = Str::slug($wanted ?: $name) ?: 'locality';
        $slug = $base;

        for ($i = 2; Locality::where('city_id', $city->id)->where('slug', $slug)->when($locality, fn ($q) => $q->whereKeyNot($locality->id))->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
