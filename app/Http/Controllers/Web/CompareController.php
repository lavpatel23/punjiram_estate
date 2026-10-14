<?php

namespace App\Http\Controllers\Web;

use App\Domain\Compare\CompareTray;
use App\Domain\Compare\ComparisonBuilder;
use App\Domain\Projects\SearchQuery;
use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Models\Comparison;
use App\Models\Developer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Compare 2–4 projects or developers side by side; shareable via /compare/{uuid}. */
class CompareController extends Controller
{
    public function __construct(private CompareTray $tray, private ComparisonBuilder $builder) {}

    public function toggle(Request $request, string $type, string $slug): RedirectResponse
    {
        $id = $this->resolveId($this->singular($type), $slug) ?? abort(404);
        $result = $this->tray->toggle($this->singular($type), $id);

        if ($result['full']) {
            return back()->with('error', 'You can compare up to '.config('punjiram.compare_max_items').' at a time. Remove one first.');
        }

        return back();
    }

    public function clear(string $type): RedirectResponse
    {
        $this->tray->clear($this->singular($type));

        return back();
    }

    public function show(Request $request, string $type): Response
    {
        $singular = $this->singular($type);

        // ?items=slug-a,slug-b makes a comparison linkable; otherwise use the tray.
        $ids = $request->filled('items')
            ? collect(explode(',', $request->string('items')->value()))->map(fn ($s) => $this->resolveId($singular, trim($s)))->filter()->take(config('punjiram.compare_max_items'))->values()->all()
            : $this->tray->items($singular);

        return $this->render($singular, $this->builder->visibleIds($singular, $ids), null, $request);
    }

    public function save(Request $request, string $type): RedirectResponse
    {
        $singular = $this->singular($type);
        $ids = $this->builder->visibleIds($singular, $this->tray->items($singular));

        if (count($ids) < 2) {
            return back()->with('error', 'Add at least two to compare first.');
        }

        $comparison = Comparison::create([
            'user_id' => $request->user()?->id,
            'session_id' => $request->session()->getId(),
            'compare_type' => $singular,
            'item_ids' => $ids,
        ]);

        return redirect()->route('compare.saved', $comparison->public_id)->with('success', $request->user() ? 'Comparison saved to your account.' : 'Comparison saved — copy the link to share it.');
    }

    public function saved(string $uuid): Response
    {
        $comparison = Comparison::where('public_id', $uuid)->firstOrFail();

        return $this->render($comparison->compare_type, $this->builder->visibleIds($comparison->compare_type, $comparison->item_ids), $comparison->public_id);
    }

    private function render(string $type, array $ids, ?string $savedId, ?Request $request = null): Response
    {
        $data = count($ids) > 0
            ? ($type === 'project' ? $this->builder->projects($ids) : $this->builder->developers($ids))
            : ['items' => [], 'rows' => []];

        return Inertia::render('public/compare', [
            'type' => $type,
            'items' => $data['items'],
            'rows' => $data['rows'],
            'savedId' => $savedId,
            'shareUrl' => $savedId ? route('compare.saved', $savedId) : null,
            // A saved comparison is fixed; the live one can be added to right here.
            'choices' => $savedId !== null || $request === null ? [] : fn () => $this->choices($type, $request, $ids),
        ]);
    }

    /**
     * What the visitor can add from the comparison page itself — the published projects or
     * developers they have not picked yet, narrowed by ?add_q=.
     *
     * @param  list<int>  $chosen
     * @return list<array{slug: string, name: string, hint: string|null}>
     */
    private function choices(string $type, Request $request, array $chosen): array
    {
        $search = trim($request->string('add_q')->value());
        $room = (int) config('punjiram.compare_max_items') - count($chosen);

        if ($room < 1) {
            return [];
        }

        if ($type === 'project') {
            return SearchQuery::visible()
                ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w
                    ->where('projects.name', 'ilike', "%{$search}%")
                    ->orWhereHas('developer', fn ($d) => $d->where('brand_name', 'ilike', "%{$search}%"))
                    ->orWhereHas('locality', fn ($l) => $l->where('name', 'ilike', "%{$search}%"))))
                ->whereNotIn('projects.id', $chosen)
                ->with(['developer:id,brand_name', 'locality:id,name', 'city:id,name'])
                ->orderByDesc('projects.published_at')
                ->limit(8)
                ->get()
                ->map(fn ($p) => [
                    'slug' => $p->slug,
                    'name' => $p->name,
                    'hint' => collect([$p->developer?->brand_name, $p->locality?->name ?? $p->city?->name])->filter()->implode(' · ') ?: null,
                ])->all();
        }

        return Developer::where('publish_state', PublishState::Published)
            ->when($search !== '', fn ($q) => $q->where('brand_name', 'ilike', "%{$search}%"))
            ->whereNotIn('id', $chosen)
            ->withCount(['projects' => fn ($q) => $q->where('publish_state', PublishState::Published)])
            ->orderBy('brand_name')
            ->limit(8)
            ->get()
            ->map(fn (Developer $d) => [
                'slug' => $d->slug,
                'name' => $d->brand_name,
                'hint' => $d->projects_count === 1 ? '1 project' : "{$d->projects_count} projects",
            ])->all();
    }

    private function singular(string $type): string
    {
        return match ($type) {
            'projects', 'project' => 'project',
            'developers', 'developer' => 'developer',
            default => abort(404),
        };
    }

    private function resolveId(string $type, string $slug): ?int
    {
        return $type === 'project'
            ? SearchQuery::visible()->where('projects.slug', $slug)->value('projects.id')
            : Developer::where('slug', $slug)->where('publish_state', PublishState::Published)->value('id');
    }
}
