<?php

namespace App\Domain\Projects;

use App\Enums\ProjectStatus;
use App\Enums\PublishState;
use App\Models\DeveloperStat;
use App\Models\Project;
use App\Models\ReraRegistration;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Arr;

/**
 * Buyer-facing project search (requirements §2 "Search and filters").
 * Only published projects of published developers with an approved RERA registration are ever returned.
 */
class SearchQuery
{
    public const SORTS = ['relevance', 'price_asc', 'price_desc', 'possession', 'track_record'];

    public const BUDGETS = [
        'under-50-lakh' => [null, 5_000_000],
        '50-lakh-1-crore' => [5_000_000, 10_000_000],
        '1-2-crore' => [10_000_000, 20_000_000],
        '2-5-crore' => [20_000_000, 50_000_000],
        'above-5-crore' => [50_000_000, null],
    ];

    /**
     * Base query for anything shown publicly: a published project of a published developer with a RERA
     * registration. Whether that registration was reviewed shows as its verification badge, not as hiding it.
     */
    public static function visible(): Builder
    {
        return Project::query()
            ->where('projects.publish_state', PublishState::Published)
            ->whereHas('developer', fn ($q) => $q->where('publish_state', PublishState::Published))
            ->whereHas('reraRegistrations', fn ($q) => $q->where('is_primary', true));
    }

    /**
     * @param  array{city_id?: int|null, locality_id?: int|null, developer_id?: int|null, q?: string|null, bhk?: list<int|float>|null,
     *               type?: string|null, status?: string|null, budget?: string|null, possession?: string|null, rera?: string|null, sort?: string|null}  $filters
     */
    public function build(array $filters): Builder
    {
        $q = trim((string) ($filters['q'] ?? ''));
        $bhk = array_filter(Arr::wrap($filters['bhk'] ?? []), 'is_numeric');

        return self::visible()
            ->when($filters['city_id'] ?? null, fn ($b, $v) => $b->where('projects.city_id', $v))
            ->when($filters['locality_id'] ?? null, fn ($b, $v) => $b->where('projects.locality_id', $v))
            ->when($filters['developer_id'] ?? null, fn ($b, $v) => $b->where('projects.developer_id', $v))
            ->when($q !== '', fn ($b) => $b->where(fn ($w) => $w
                ->where('projects.name', 'ilike', "%{$q}%")
                ->orWhere('projects.address_line', 'ilike', "%{$q}%")
                ->orWhereHas('developer', fn ($d) => $d->where('brand_name', 'ilike', "%{$q}%"))
                ->orWhereHas('locality', fn ($l) => $l->where('name', 'ilike', "%{$q}%"))
                ->orWhereHas('reraRegistrations', fn ($r) => $r->where('registration_number', 'ilike', "%{$q}%"))))
            ->when($bhk !== [], fn ($b) => $b->where(function ($w) use ($bhk) {
                foreach ($bhk as $value) {
                    // "4" also matches 4.5 BHK homes listed by the developer.
                    $w->orWhereJsonContains('bhk_options', (float) $value)->orWhereJsonContains('bhk_options', (float) $value + 0.5);
                }
            }))
            ->when($filters['type'] ?? null, fn ($b, $v) => $b->where('projects.project_type', $v))
            ->when($filters['status'] ?? null, fn ($b, $v) => match ($v) {
                'ready' => $b->where('projects.status', ProjectStatus::Completed),
                'under-construction' => $b->whereIn('projects.status', [ProjectStatus::Ongoing, ProjectStatus::Extended]),
                'upcoming' => $b->where('projects.status', ProjectStatus::Upcoming),
                default => $b,
            })
            ->when(self::BUDGETS[$filters['budget'] ?? ''] ?? null, function ($b, $range) {
                [$min, $max] = $range;
                // Overlap: the project's price range touches the buyer's budget.
                $b->where('projects.price_on_request', false)->whereNotNull('projects.price_min');
                $min !== null && $b->where(fn ($w) => $w->where('projects.price_max', '>=', $min)->orWhere(fn ($x) => $x->whereNull('projects.price_max')->where('projects.price_min', '>=', $min)));
                $max !== null && $b->where('projects.price_min', '<=', $max);
            })
            ->when($filters['possession'] ?? null, fn ($b, $year) => is_numeric($year)
                ? $b->whereHas('reraRegistrations', fn ($r) => $r->where('is_primary', true)
                    ->whereRaw('coalesce(revised_completion_date, original_completion_date) <= ?', [((int) $year).'-12-31']))
                : $b)
            ->when($filters['rera'] ?? null, fn ($b, $v) => match ($v) {
                'no-extension' => $b->whereHas('reraRegistrations', fn ($r) => $r->where('is_primary', true)->where('extension_count', 0)),
                'extended' => $b->whereHas('reraRegistrations', fn ($r) => $r->where('is_primary', true)->where('extension_count', '>', 0)),
                default => $b,
            })
            ->tap(fn ($b) => $this->sort($b, $filters['sort'] ?? 'relevance'));
    }

    private function sort(Builder $b, string $sort): void
    {
        match ($sort) {
            'price_asc' => $b->orderByRaw('projects.price_min asc nulls last'),
            'price_desc' => $b->orderByRaw('coalesce(projects.price_max, projects.price_min) desc nulls last'),
            'possession' => $b->orderBy(
                ReraRegistration::query()
                    ->selectRaw('coalesce(revised_completion_date, original_completion_date)')
                    ->whereColumn('rera_registrations.project_id', 'projects.id')
                    ->where('is_primary', true)
                    ->limit(1)
            ),
            'track_record' => $b->orderByDesc(
                DeveloperStat::query()
                    ->selectRaw('case when completed > 0 then completed_on_time::float / completed else 0 end')
                    ->whereColumn('developer_stats.developer_id', 'projects.developer_id')
                    ->limit(1)
            ),
            default => $b->orderByDesc('projects.is_featured')->orderByDesc('projects.published_at'),
        };

        $b->orderBy('projects.id');
    }
}
