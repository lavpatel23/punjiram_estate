<?php

namespace App\Domain\Compare;

use App\Domain\Projects\SearchQuery;
use App\Enums\PublishState;
use App\Http\Presenters\PublicPresenter;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\DeveloperVerificationCheck;
use App\Models\Project;
use App\Models\ReraApprovalOnRecord;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Side-by-side facts for 2–4 projects or developers (requirements §2: "factual only").
 * Rows never rank or colour one item over another.
 */
class ComparisonBuilder
{
    /** @param list<int> $ids */
    public function projects(array $ids): array
    {
        $projects = SearchQuery::visible()->whereIn('projects.id', $ids)->with([...PublicPresenter::CARD_WITH, 'primaryRegistration'])->get()
            ->sortBy(fn (Project $p) => array_search($p->id, $ids, true))->values();

        $amenities = DB::table('project_amenities')->whereIn('project_id', $projects->pluck('id'))->selectRaw('project_id, count(*) as c')->groupBy('project_id')->pluck('c', 'project_id');
        $approvals = ReraApprovalOnRecord::whereIn('rera_registration_id', $projects->pluck('primaryRegistration.id')->filter())
            ->selectRaw('rera_registration_id, count(*) as c')->groupBy('rera_registration_id')->pluck('c', 'rera_registration_id');

        $row = fn (string $label, callable $value, ?string $source = null) => [
            'label' => $label,
            'source' => $source,
            'values' => $projects->map(fn (Project $p) => $value($p, $p->primaryRegistration))->all(),
        ];
        $date = fn ($d) => $d?->format('M Y');
        $price = fn (Project $p) => $p->price_on_request || $p->price_min === null ? 'On request' : '₹'.number_format((float) $p->price_min).($p->price_max ? ' – ₹'.number_format((float) $p->price_max) : '');

        return [
            'items' => PublicPresenter::projectCards(new Collection($projects->all())),
            'rows' => [
                $row('Developer', fn ($p) => $p->developer?->brand_name),
                $row('Developer on-time record', fn ($p) => $this->onTime($p->developer?->stats), 'RERA dates of published projects'),
                $row('Location', fn ($p) => collect([$p->locality?->name, $p->city?->name])->filter()->implode(', ')),
                $row('Construction status', fn ($p) => ucfirst(str_replace('_', ' ', $p->status->value))),
                $row('Price', $price, 'Developer'),
                $row('Configuration', fn ($p) => $p->bhk_options ? implode(', ', $p->bhk_options).' BHK' : (collect($p->unit_types ?? [])->map(fn ($t) => ucfirst(str_replace('_', ' ', $t)))->implode(', ') ?: '—'), 'Developer'),
                $row('Carpet area', fn ($p) => $p->carpet_sqft_min ? number_format((float) $p->carpet_sqft_min).($p->carpet_sqft_max ? '–'.number_format((float) $p->carpet_sqft_max) : '').' sq ft' : '—', 'Developer'),
                $row('RERA number', fn ($p, $r) => $r?->registration_number, 'GujRERA'),
                $row('Registered on', fn ($p, $r) => $date($r?->registration_date), 'GujRERA'),
                $row('Original completion', fn ($p, $r) => $date($r?->original_completion_date) ?? 'Being confirmed', 'GujRERA'),
                $row('Revised completion', fn ($p, $r) => $date($r?->revised_completion_date) ?? '—', 'GujRERA'),
                $row('Extensions', fn ($p, $r) => (string) ($r?->extension_count ?? 0), 'GujRERA'),
                $row('Quarterly reports filed', fn ($p, $r) => $r?->qpr_required_count ? "{$r->qpr_complied_count} of {$r->qpr_required_count}" : '—', 'GujRERA'),
                $row('Total units', fn ($p) => $p->total_units ? (string) $p->total_units : '—'),
                $row('Towers / blocks', fn ($p) => $p->total_towers ? (string) $p->total_towers : '—'),
                $row('Land area', fn ($p, $r) => $r?->land_area_sqm ? number_format((float) $r->land_area_sqm).' sq m' : '—', 'GujRERA'),
                $row('Approvals on record', fn ($p, $r) => (string) ($approvals[$r?->id] ?? 0), 'GujRERA'),
                $row('Amenities listed', fn ($p) => (string) ($amenities[$p->id] ?? 0)),
            ],
        ];
    }

    /** @param list<int> $ids */
    public function developers(array $ids): array
    {
        $developers = Developer::where('publish_state', PublishState::Published)->whereIn('id', $ids)->with(['stats', 'hqCity:id,name', 'media'])->get()
            ->sortBy(fn (Developer $d) => array_search($d->id, $ids, true))->values();

        $entities = DeveloperEntity::whereIn('developer_id', $developers->pluck('id'))->get()->groupBy('developer_id');
        $checks = DeveloperVerificationCheck::whereIn('developer_id', $developers->pluck('id'))->whereNull('entity_id')->where('status', 'verified')
            ->selectRaw('developer_id, count(*) as c')->groupBy('developer_id')->pluck('c', 'developer_id');

        $row = fn (string $label, callable $value, ?string $source = null) => [
            'label' => $label,
            'source' => $source,
            'values' => $developers->map(fn (Developer $d) => $value($d, $d->stats))->all(),
        ];

        return [
            'items' => $developers->map(fn (Developer $d) => [...PublicPresenter::developerStrip($d), 'city' => $d->hqCity?->name])->all(),
            'rows' => [
                $row('Headquarters', fn ($d) => $d->hqCity?->name ?? '—'),
                $row('Founded', fn ($d) => $d->founded_year ? (string) $d->founded_year : '—', 'Developer'),
                $row('Legal entities on RERA', fn ($d) => (string) ($entities[$d->id] ?? collect())->count(), 'GujRERA / MCA'),
                $row('Projects published', fn ($d, $s) => (string) ($s?->total_projects ?? 0)),
                $row('Completed', fn ($d, $s) => (string) ($s?->completed ?? 0)),
                $row('Completed on time', fn ($d, $s) => $this->onTime($s), 'RERA original vs actual dates'),
                $row('Ever extended', fn ($d, $s) => (string) ($s?->projects_ever_extended ?? 0), 'GujRERA'),
                $row('Currently past original date', fn ($d, $s) => (string) ($s?->currently_delayed ?? 0), 'GujRERA'),
                $row('Average delay (completed)', fn ($d, $s) => $s?->avg_delay_days_completed !== null ? round((float) $s->avg_delay_days_completed).' days' : '—'),
                $row('First RERA registration', fn ($d, $s) => $s?->first_project_year ? (string) $s->first_project_year : '—', 'GujRERA'),
                $row('Published RERA complaints', fn ($d, $s) => (string) ($s?->rera_complaints_total ?? 0), 'GujRERA'),
                $row('Published court cases', fn ($d, $s) => (string) ($s?->legal_cases_total ?? 0), 'Court records'),
                $row('Verification checks passed', fn ($d) => ($checks[$d->id] ?? 0).' of 8', 'PUNJIRAM'),
            ],
        ];
    }

    private function onTime($stats): string
    {
        $measured = ($stats?->completed_on_time ?? 0) + ($stats?->completed_after_original_date ?? 0);

        return $measured > 0 ? "{$stats->completed_on_time} of {$measured}" : 'Not yet measurable';
    }

    /** Keep only ids that are currently public. @param list<int> $ids @return list<int> */
    public function visibleIds(string $type, array $ids): array
    {
        return array_values(array_intersect($ids, $type === 'project'
            ? SearchQuery::visible()->whereIn('projects.id', $ids)->pluck('projects.id')->all()
            : Developer::where('publish_state', PublishState::Published)->whereIn('id', $ids)->pluck('id')->all()));
    }
}
