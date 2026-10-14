<?php

namespace App\Http\Middleware;

use App\Domain\Compare\CompareTray;
use App\Domain\Geo\CityContext;
use App\Models\Developer;
use App\Models\Project;
use App\Models\SavedItem;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'app' => [
                'name' => config('app.name'),
            ],
            'auth' => [
                'user' => $user ? [
                    'id' => $user->public_id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'type' => $user->user_type,
                    'isStaff' => $user->isStaff(),
                    'roles' => $user->getRoleNames(),
                    'permissions' => $user->isStaff() ? $user->getAllPermissions()->pluck('name') : [],
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'consent' => ['text' => config('punjiram.consent_text'), 'version' => config('punjiram.consent_text_version')],
            // The city the visitor is browsing, and the ones they can switch to (header switcher).
            'cities' => fn () => app(CityContext::class)->cities()->map(fn ($c) => ['name' => $c->name, 'slug' => $c->slug])->values(),
            'city' => fn () => ($city = app(CityContext::class)->current()) ? ['name' => $city->name, 'slug' => $city->slug] : null,
            // Compare tray (session) and saved items (account), so every card can show its state.
            'compare' => fn () => $this->compareTray($request),
            'saved' => fn () => $user ? [
                'project' => Project::whereIn('id', SavedItem::where('user_id', $user->id)->where('saveable_type', 'project')->select('saveable_id'))->pluck('slug'),
                'developer' => Developer::whereIn('id', SavedItem::where('user_id', $user->id)->where('saveable_type', 'developer')->select('saveable_id'))->pluck('slug'),
            ] : null,
            'ziggy' => fn () => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
        ];
    }

    /** @return array{project: list<array{slug: string, name: string}>, developer: list<array{slug: string, name: string}>, max: int} */
    private function compareTray(Request $request): array
    {
        $tray = new CompareTray($request->session());
        $projects = Project::whereIn('id', $tray->items('project'))->get(['id', 'slug', 'name'])->keyBy('id');
        $developers = Developer::whereIn('id', $tray->items('developer'))->get(['id', 'slug', 'brand_name'])->keyBy('id');

        return [
            'project' => collect($tray->items('project'))->map(fn ($id) => $projects->get($id))->filter()->map(fn ($p) => ['slug' => $p->slug, 'name' => $p->name])->values()->all(),
            'developer' => collect($tray->items('developer'))->map(fn ($id) => $developers->get($id))->filter()->map(fn ($d) => ['slug' => $d->slug, 'name' => $d->brand_name])->values()->all(),
            'max' => (int) config('punjiram.compare_max_items'),
        ];
    }
}
