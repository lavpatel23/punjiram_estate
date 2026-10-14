<?php

namespace App\Http\Controllers\Web;

use App\Domain\Projects\SearchQuery;
use App\Http\Controllers\Controller;
use App\Http\Presenters\PublicPresenter;
use App\Models\Amenity;
use App\Models\LegalCase;
use App\Models\LegalCaseParty;
use App\Models\Media;
use App\Models\ProjectConfiguration;
use App\Models\ProjectProfessional;
use App\Models\PublicRecordLink;
use App\Models\ReraApprovalOnRecord;
use App\Models\ReraBlock;
use App\Models\ReraComplaint;
use App\Models\ReraInventory;
use App\Models\ReraOrder;
use App\Models\ReraQuarterlyReport;
use App\Models\ReraRegistration;
use App\Models\ReraUnit;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function show(string $slug): Response
    {
        $project = SearchQuery::visible()->where('slug', $slug)->with(PublicPresenter::CARD_WITH)->firstOrFail();
        // The card eager-load selects only a few registration columns; the page needs the full record.
        $reg = $project->primaryRegistration()->firstOrFail();
        $source = PublicPresenter::reraSource($reg);
        $media = $project->media->sortBy('sort_order');

        $amenityRows = DB::table('project_amenities')->where('project_id', $project->id)->get()->keyBy('amenity_id');
        $amenities = Amenity::whereIn('id', $amenityRows->keys())->orderBy('name')->get()->groupBy('category')
            ->map(fn ($items, $category) => [
                'category' => $category,
                'items' => $items->map(fn (Amenity $a) => [
                    'name' => $a->name,
                    'status' => $amenityRows[$a->id]->status,
                    'verification' => $amenityRows[$a->id]->verification_status,
                ])->values(),
            ])->values();

        return Inertia::render('public/project', [
            'project' => [
                ...PublicPresenter::projectCard($project),
                'description' => $project->description,
                'address' => $project->address_line,
                'totalUnits' => $project->total_units,
                'totalTowers' => $project->total_towers,
                'landAreaSqm' => $project->land_area_sqm !== null ? (float) $project->land_area_sqm : null,
                'openSpacePct' => $project->open_space_pct !== null ? (float) $project->open_space_pct : null,
                'marketedPossession' => $project->marketed_possession_date?->toDateString(),
                'verificationStatus' => $project->verification_status->value,
                'lastVerifiedAt' => $project->last_verified_at?->toIso8601String(),
                'boundary' => $reg->boundary_geojson ?? [],
            ],
            'gallery' => $media->whereIn('collection', ['gallery', 'exterior', 'interior', 'amenity', 'sample_flat', 'construction'])
                ->map(fn (Media $m) => ['url' => PublicPresenter::url($m), 'caption' => $m->caption, 'alt' => $m->alt_text ?? $project->name, 'collection' => $m->collection, 'sourceKind' => $m->source_kind->value])->values(),
            'plans' => $media->whereIn('collection', ['master_plan', 'layout_plan', 'floor_plan', 'location_map'])
                ->map(fn (Media $m) => ['url' => PublicPresenter::url($m), 'caption' => $m->caption, 'collection' => $m->collection])->values(),
            'rera' => [
                'number' => $reg->registration_number,
                'source' => $source,
                'status' => $reg->verification_status->value,
                'registeredOn' => $reg->registration_date?->toDateString(),
                'originalCompletion' => $reg->original_completion_date?->toDateString(),
                'revisedCompletion' => $reg->revised_completion_date?->toDateString(),
                'actualCompletion' => $reg->actual_completion_date?->toDateString(),
                'extensions' => $reg->extension_count,
                'qprFiled' => $reg->qpr_complied_count,
                'qprRequired' => $reg->qpr_required_count,
                'landAreaSqm' => $reg->land_area_sqm !== null ? (float) $reg->land_area_sqm : null,
                'carpetSqmMin' => $reg->carpet_area_sqm_min !== null ? (float) $reg->carpet_area_sqm_min : null,
                'carpetSqmMax' => $reg->carpet_area_sqm_max !== null ? (float) $reg->carpet_area_sqm_max : null,
                'configurationText' => $reg->configuration_text,
                'planAuthority' => $reg->plan_passing_authority,
            ],
            'configurations' => ProjectConfiguration::where('project_id', $project->id)->orderBy('sort_order')->orderBy('bhk')->get()
                ->map(fn (ProjectConfiguration $c) => [
                    'label' => $c->label,
                    'unitType' => $c->unit_type,
                    'bhk' => $c->bhk !== null ? (float) $c->bhk : null,
                    'carpetMin' => $c->carpet_sqft_min !== null ? (float) $c->carpet_sqft_min : null,
                    'carpetMax' => $c->carpet_sqft_max !== null ? (float) $c->carpet_sqft_max : null,
                    'superBuiltup' => $c->super_builtup_sqft !== null ? (float) $c->super_builtup_sqft : null,
                    'units' => $c->total_units,
                    'available' => $c->available_units,
                    'priceMin' => $c->price_min !== null ? (float) $c->price_min : null,
                    'priceMax' => $c->price_max !== null ? (float) $c->price_max : null,
                    'pricePerSqft' => $c->price_per_sqft !== null ? (float) $c->price_per_sqft : null,
                    'priceOnRequest' => $c->price_on_request || $c->price_min === null,
                    'verification' => $c->verification_status->value,
                ]),
            'booking' => $this->booking($reg),
            'construction' => [
                'blocks' => ReraBlock::where('rera_registration_id', $reg->id)->orderBy('block_name')->get()->map(fn (ReraBlock $b) => [
                    'name' => $b->block_name,
                    'progress' => $b->progress_pct !== null ? (float) $b->progress_pct : null,
                    'amenities' => $b->common_amenities_pct !== null ? (float) $b->common_amenities_pct : null,
                    'asOf' => $b->progress_as_of?->toDateString(),
                    'buReceivedOn' => $b->bu_oc_received_on?->toDateString(),
                ]),
                'reports' => ReraQuarterlyReport::where('rera_registration_id', $reg->id)->orderBy('fiscal_year')->orderBy('quarter')->get()
                    ->map(fn ($q) => ['period' => "Q{$q->quarter} FY {$q->fiscal_year}", 'progress' => $q->construction_progress_pct !== null ? (float) $q->construction_progress_pct : null]),
            ],
            'approvals' => ReraApprovalOnRecord::where('rera_registration_id', $reg->id)->orderBy('approval_type')->orderBy('block_name')->get()
                ->map(fn (ReraApprovalOnRecord $a) => ['label' => $a->approval_type->label(), 'block' => $a->block_name]),
            'amenities' => $amenities,
            'team' => ProjectProfessional::where('project_id', $project->id)->with('professional:id,name,registration_no')->get()
                ->map(fn (ProjectProfessional $p) => ['role' => str_replace('_', ' ', $p->role), 'name' => $p->professional?->name, 'registrationNo' => $p->professional?->registration_no]),
            'records' => [
                'complaints' => ReraComplaint::where('project_id', $project->id)->where('is_published', true)->orderByDesc('filed_on')->get()
                    ->map(fn (ReraComplaint $c) => ['number' => $c->complaint_no, 'filedOn' => $c->filed_on?->toDateString(), 'status' => $c->status, 'summary' => $c->summary, 'sourceUrl' => $c->source_url]),
                'orders' => ReraOrder::where('rera_registration_id', $reg->id)->where('is_published', true)->orderByDesc('order_date')->get()
                    ->map(fn (ReraOrder $o) => ['number' => $o->order_no, 'date' => $o->order_date?->toDateString(), 'type' => $o->order_type, 'summary' => $o->summary, 'compliance' => $o->compliance_status, 'sourceUrl' => $o->source_url]),
                // Cases whose party is this project; cases against the brand or its entities stay on the developer profile.
                'cases' => LegalCaseParty::where('project_id', $project->id)
                    ->whereHas('legalCase', fn ($q) => $q->where('is_published', true))
                    ->with('legalCase.court')->get()->pluck('legalCase')->unique('id')
                    ->map(fn (LegalCase $c) => [
                        'court' => $c->court?->name,
                        'number' => $c->case_number,
                        'status' => $c->status,
                        'filedOn' => $c->filed_on?->toDateString(),
                        'summary' => $c->nature_summary,
                        'sourceUrl' => $c->source_url,
                    ])->values(),
                'public' => PublicRecordLink::where('linkable_type', 'project')->where('linkable_id', $project->id)
                    ->whereHas('publicRecord', fn ($q) => $q->where('is_published', true))->with('publicRecord')->get()
                    ->map(fn ($l) => ['title' => $l->publicRecord->title, 'summary' => $l->publicRecord->summary, 'source' => $l->publicRecord->source_name, 'url' => $l->publicRecord->source_url, 'date' => $l->publicRecord->published_on?->toDateString()]),
            ],
            'similar' => PublicPresenter::projectCards(
                SearchQuery::visible()
                    ->where('projects.id', '!=', $project->id)
                    ->where('projects.city_id', $project->city_id)
                    ->orderByRaw('projects.locality_id = ? desc', [$project->locality_id ?? 0])
                    ->orderByDesc('projects.published_at')
                    ->with(PublicPresenter::CARD_WITH)
                    ->limit(3)
                    ->get()
            ),
        ]);
    }

    /**
     * Units booked / available as the promoter last declared on RERA: the inventory table ("as on"),
     * or counted from the unit-wise list when the inventory table was not filed.
     *
     * @return array{asOf: ?string, total: int, booked: int, available: int, byType: list<array<string, mixed>>, byBlock: list<array<string, mixed>>}|null
     */
    private function booking(ReraRegistration $reg): ?array
    {
        $asOf = ReraInventory::where('rera_registration_id', $reg->id)->max('as_of_date');

        if ($asOf) {
            $rows = ReraInventory::where('rera_registration_id', $reg->id)->where('as_of_date', $asOf)->get()
                ->map(fn (ReraInventory $i) => [
                    'type' => $i->unit_type ?: 'Other',
                    'block' => $i->tower_name ?: '—',
                    'total' => (int) $i->total_units,
                    'booked' => (int) $i->booked_units,
                    'available' => (int) $i->available_units,
                ]);
        } else {
            $units = ReraUnit::where('rera_registration_id', $reg->id)->get(['unit_type', 'tower_name', 'booking_status', 'as_of_date']);
            $asOf = $units->max('as_of_date');
            $rows = $units->map(fn (ReraUnit $u) => [
                'type' => $u->unit_type ?: 'Other',
                'block' => $u->tower_name ?: '—',
                'total' => 1,
                'booked' => $u->booking_status === 'booked' ? 1 : 0,
                'available' => $u->booking_status === 'available' ? 1 : 0,
            ]);
        }

        if ($rows->sum('total') === 0) {
            return null;
        }

        $sum = fn ($group, $key) => $group->map(fn ($g, $name) => [
            $key => $name,
            'total' => $g->sum('total'),
            'booked' => $g->sum('booked'),
            'available' => $g->sum('available'),
        ])->sortByDesc('total')->values()->all();

        return [
            'asOf' => $asOf ? Carbon::parse($asOf)->toDateString() : null,
            'total' => $rows->sum('total'),
            'booked' => $rows->sum('booked'),
            'available' => $rows->sum('available'),
            'byType' => $sum($rows->groupBy('type'), 'type'),
            'byBlock' => $sum($rows->groupBy('block'), 'block'),
        ];
    }
}
