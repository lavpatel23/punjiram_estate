<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Developers\BrandSuggester;
use App\Domain\Review\ReviewDecisions;
use App\Http\Controllers\Controller;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\PersonRole;
use App\Models\Project;
use App\Models\ReraFieldChange;
use App\Models\ReraPromoter;
use App\Models\ReraRegistration;
use App\Models\ReviewQueue;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

class ReviewQueueController extends Controller
{
    public const QUEUES = [
        'rera_import' => 'RERA imports',
        'rera_change' => 'RERA changes',
        'entity_match' => 'Entity → brand',
        'project_content' => 'Project content',
        'document' => 'Documents',
        'public_record' => 'Public records',
        'legal_case' => 'Legal cases',
        'record_response' => 'Developer responses',
        'duplicate' => 'Duplicates',
    ];

    public function __construct(private ReviewDecisions $decisions) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $queues = collect(self::QUEUES)->filter(fn ($_, $queue) => $user->can('review.'.$queue));
        $queue = $request->string('queue')->value();
        $queue = $queues->has($queue) ? $queue : $queues->keys()->first();
        $status = $request->string('status', 'open')->value();

        $openCounts = ReviewQueue::query()
            ->whereIn('queue', $queues->keys())
            ->where('is_open', true)
            ->selectRaw('queue, count(*) as aggregate')
            ->groupBy('queue')
            ->pluck('aggregate', 'queue');

        $items = ReviewQueue::query()
            ->where('queue', $queue)
            ->when($status === 'open', fn ($q) => $q->where('is_open', true))
            ->when($status === 'closed', fn ($q) => $q->whereNull('is_open'))
            ->when($request->string('assigned')->value() === 'me', fn ($q) => $q->where('assigned_to', $user->id))
            ->with(['reviewable', 'assignedTo:id,name'])
            ->orderByRaw('is_open is null')
            ->orderBy('priority')
            ->oldest()
            ->paginate(25)
            ->withQueryString()
            ->through(fn (ReviewQueue $item) => [
                'id' => $item->id,
                'title' => $this->title($item),
                'priority' => $item->priority,
                'status' => $item->status,
                'assignee' => $item->assignedTo?->name,
                'createdAt' => $item->created_at?->toIso8601String(),
                'dueAt' => $item->due_at?->toIso8601String(),
                'notes' => $item->meta['notes'] ?? [],
            ]);

        return Inertia::render('admin/review/index', [
            'queues' => $queues->map(fn ($label, $key) => ['key' => $key, 'label' => $label, 'open' => (int) ($openCounts[$key] ?? 0)])->values(),
            'queue' => $queue,
            'filters' => ['status' => $status, 'assigned' => $request->string('assigned')->value() ?: 'any'],
            'items' => $items,
        ]);
    }

    public function show(Request $request, ReviewQueue $item): Response
    {
        abort_unless($this->decisions->canReview($request->user(), $item), 403);

        $item->load(['reviewable', 'assignedTo:id,name', 'closedBy:id,name']);

        return Inertia::render('admin/review/show', [
            'item' => [
                'id' => $item->id,
                'queue' => $item->queue,
                'queueLabel' => self::QUEUES[$item->queue] ?? $item->queue,
                'title' => $this->title($item),
                'priority' => $item->priority,
                'status' => $item->status,
                'isOpen' => (bool) $item->is_open,
                'assignee' => $item->assignedTo ? ['id' => $item->assignedTo->id, 'name' => $item->assignedTo->name] : null,
                'closedBy' => $item->closedBy?->name,
                'closedAt' => $item->closed_at?->toIso8601String(),
                'decisionReason' => $item->decision_reason,
                'meta' => $item->meta ?? [],
                'createdAt' => $item->created_at?->toIso8601String(),
            ],
            'subject' => $this->subject($item),
            'history' => $item->reviewActions()->with('actorUser:id,name')->latest('id')->get()->map(fn ($a) => [
                'id' => $a->id,
                'action' => $a->action,
                'comment' => $a->comment,
                'actor' => $a->actorUser?->name,
                'at' => $a->created_at?->toIso8601String(),
            ]),
            'staff' => User::role(User::STAFF_ROLES)->where('status', 'active')->orderBy('name')->get(['id', 'name']),
            'blockedReason' => $this->separationBlock($item, $request->user()),
        ]);
    }

    public function assign(Request $request, ReviewQueue $item): RedirectResponse
    {
        $this->authorizeItem($request, $item);
        $data = $request->validate(['user_id' => ['nullable', 'integer', 'exists:users,id']]);
        $this->decisions->assign($item, $request->user(), isset($data['user_id']) ? User::find($data['user_id']) : null);

        return back()->with('success', 'Assignment updated.');
    }

    public function comment(Request $request, ReviewQueue $item): RedirectResponse
    {
        $this->authorizeItem($request, $item);
        $data = $request->validate(['comment' => ['required', 'string', 'max:2000']]);
        $this->decisions->comment($item, $request->user(), $data['comment']);

        return back()->with('success', 'Comment added.');
    }

    public function approve(Request $request, ReviewQueue $item): RedirectResponse
    {
        $this->authorizeItem($request, $item);
        $data = $request->validate(['comment' => ['nullable', 'string', 'max:2000']]);
        $this->decisions->approve($item, $request->user(), $data['comment'] ?? null);

        return redirect()->route('admin.review.index', ['queue' => $item->queue])->with('success', 'Approved.');
    }

    public function reject(Request $request, ReviewQueue $item): RedirectResponse
    {
        $this->authorizeItem($request, $item);
        $data = $request->validate(['reason' => ['required', 'string', 'min:5', 'max:2000']]);
        $this->decisions->reject($item, $request->user(), $data['reason']);

        return redirect()->route('admin.review.index', ['queue' => $item->queue])->with('success', 'Rejected.');
    }

    public function requestInfo(Request $request, ReviewQueue $item): RedirectResponse
    {
        $this->authorizeItem($request, $item);
        $data = $request->validate(['reason' => ['required', 'string', 'min:5', 'max:2000']]);
        $this->decisions->requestInfo($item, $request->user(), $data['reason']);

        return back()->with('success', 'Marked as needing information.');
    }

    private function authorizeItem(Request $request, ReviewQueue $item): void
    {
        abort_unless($this->decisions->canReview($request->user(), $item), 403);
    }

    private function separationBlock(ReviewQueue $item, User $user): ?string
    {
        if (! $item->reviewable instanceof ReraRegistration) {
            return null;
        }

        $importer = $item->reviewable->latestSnapshot()->with('scrapeRun')->first()?->scrapeRun?->triggered_by;

        return $importer && $importer === $user->id ? 'You started this import, so another reviewer must approve it.' : null;
    }

    private function title(ReviewQueue $item): string
    {
        $r = $item->reviewable;

        return match (true) {
            $r instanceof ReraRegistration => $r->project_name_on_portal.' · '.$r->registration_number,
            $r instanceof DeveloperEntity => $r->legal_name,
            $r instanceof Project => $r->name,
            $r instanceof Developer => $r->brand_name,
            default => ucfirst(str_replace('_', ' ', $item->reviewable_type)).' #'.$item->reviewable_id,
        };
    }

    /** @return array<string, mixed>|null the record under review, shaped per type */
    private function subject(ReviewQueue $item): ?array
    {
        $r = $item->reviewable;

        return match (true) {
            $r instanceof ReraRegistration => $this->registrationSubject($r),
            $r instanceof DeveloperEntity => $this->entitySubject($r),
            $r instanceof Project => ['type' => 'project', 'id' => $r->id, 'name' => $r->name],
            default => null,
        };
    }

    private function registrationSubject(ReraRegistration $r): array
    {
        $r->load(['reraPromoter.developerEntity.developer', 'project:id,name,slug,publish_state', 'district:id,name', 'taluka:id,name']);

        $date = fn ($d) => $d?->toDateString();

        return [
            'type' => 'rera_registration',
            'id' => $r->id,
            'registrationNumber' => $r->registration_number,
            'sourceUrl' => $r->source_url,
            'reviewState' => $r->review_state->value,
            'verificationStatus' => $r->verification_status->value,
            'needsOriginalDate' => $r->original_completion_date === null,
            'registrationDate' => $r->registration_date?->toDateString(),
            'revisedDate' => $r->revised_completion_date?->toDateString(),
            'facts' => [
                ['label' => 'Project name on portal', 'value' => $r->project_name_on_portal],
                ['label' => 'Project type', 'value' => $r->project_type_on_portal],
                ['label' => 'Portal category', 'value' => $r->status_on_portal],
                ['label' => 'Derived status', 'value' => $r->normalized_status?->label()],
                ['label' => 'Registered on', 'value' => $date($r->registration_date)],
                ['label' => 'Proposed start', 'value' => $date($r->proposed_start_date)],
                ['label' => 'Original completion', 'value' => $date($r->original_completion_date) ?? 'Unknown — enter from the RERA certificate'],
                ['label' => 'Revised completion', 'value' => $date($r->revised_completion_date)],
                ['label' => 'Actual completion (BU/OC)', 'value' => $date($r->actual_completion_date)],
                ['label' => 'Extensions', 'value' => (string) $r->extension_count],
                ['label' => 'Total units', 'value' => $r->total_units !== null ? (string) $r->total_units : 'Not published'],
                ['label' => 'Towers / blocks', 'value' => $r->total_buildings !== null ? (string) $r->total_buildings : null],
                ['label' => 'Land area (sq m)', 'value' => $r->land_area_sqm],
                ['label' => 'Configuration', 'value' => $r->configuration_text],
                ['label' => 'Quarterly compliance', 'value' => $r->qpr_required_count !== null ? "{$r->qpr_complied_count} of {$r->qpr_required_count} filed" : null],
                ['label' => 'Address', 'value' => $r->address_on_portal],
                ['label' => 'District / taluka', 'value' => trim(($r->district?->name ?? '').' / '.($r->taluka?->name ?? ''), ' /') ?: null],
                ['label' => 'Promoter', 'value' => $r->reraPromoter?->name_on_portal],
            ],
            'project' => $r->project ? ['id' => $r->project->id, 'name' => $r->project->name, 'publishState' => $r->project->publish_state->value] : null,
            'entity' => ($e = $r->reraPromoter?->developerEntity) ? [
                'id' => $e->id,
                'legalName' => $e->legal_name,
                'brand' => $e->developer?->brand_name,
            ] : null,
            'changes' => ReraFieldChange::where('rera_registration_id', $r->id)
                ->latest('detected_at')->limit(50)->get()
                ->map(fn (ReraFieldChange $c) => [
                    'id' => $c->id,
                    'field' => $c->field_name,
                    'old' => $c->old_value,
                    'new' => $c->new_value,
                    'significant' => $c->is_significant,
                    'acknowledged' => $c->acknowledged_at !== null,
                    'detectedAt' => $c->detected_at?->toIso8601String(),
                ]),
            'counts' => [
                'blocks' => $r->reraBlocks()->count(),
                'approvals' => $r->reraApprovalsOnRecord()->count(),
                'complaints' => $r->reraComplaints()->count(),
                'quarterlyReports' => $r->reraQuarterlyReports()->count(),
            ],
        ];
    }

    private function entitySubject(DeveloperEntity $e): array
    {
        $group = ReraPromoter::where('developer_entity_id', $e->id)->whereNotNull('group_profile')->latest('last_seen_at')->value('group_profile');
        $group = is_string($group) ? json_decode($group, true) : ($group ?? []);

        // Shared website / email domain / people with entities already in a brand first, then similar brand names.
        $bySignals = app(BrandSuggester::class)->brandsFor($e);
        $byName = Developer::query()
            ->selectRaw('id, brand_name, similarity(lower(brand_name), ?) as score', [$e->normalized_name])
            ->whereRaw('similarity(lower(brand_name), ?) > 0.2', [$e->normalized_name])
            ->whereNotIn('id', $bySignals->pluck('id'))
            ->orderByDesc('score')
            ->limit(5)
            ->get()
            ->map(fn ($d) => ['id' => $d->id, 'brandName' => $d->brand_name, 'score' => round((float) $d->score, 2), 'reasons' => ['Similar name']]);
        $suggestions = $bySignals->concat($byName)->values();

        return [
            'type' => 'developer_entity',
            'id' => $e->id,
            'legalName' => $e->legal_name,
            'facts' => array_values(array_filter([
                ['label' => 'Entity type', 'value' => $e->entity_kind->label()],
                ['label' => 'CIN', 'value' => $e->cin],
                ['label' => 'LLPIN', 'value' => $e->llpin],
                ['label' => 'PAN', 'value' => $e->pan_masked],
                ['label' => 'Incorporated', 'value' => $e->date_of_incorporation?->toDateString()],
                ['label' => 'Email', 'value' => $e->email],
                ['label' => 'Website', 'value' => $e->website],
                // Declared by the promoter on RERA, unverified — useful when deciding the brand.
                ['label' => 'Declared group', 'value' => $group['developerGroupName'] ?? null],
                ['label' => 'Group website', 'value' => $group['websiteUrl'] ?? null],
                ['label' => 'Group projects (declared)', 'value' => isset($group['totalProjectsTillDate'])
                    ? "{$group['totalProjectsTillDate']} total · ".($group['completedProjectsByGroupEntity'] ?? '?').' completed · '.($group['ongoingProjectsByGroupEntity'] ?? '?').' ongoing'
                    : null],
                ['label' => 'Group experience (declared)', 'value' => isset($group['yearsOfExperienceOfGroupEntity']) ? $group['yearsOfExperienceOfGroupEntity'].' years' : null],
            ], fn ($f) => filled($f['value']))),
            'brand' => ($d = $e->developer()->first()) ? ['id' => $d->id, 'brandName' => $d->brand_name] : null,
            'suggestedBrandName' => $this->suggestBrandName($e),
            'suggestions' => $suggestions,
            'developers' => Developer::orderBy('brand_name')->limit(500)->get(['id', 'brand_name'])->map(fn ($d) => ['id' => $d->id, 'brandName' => $d->brand_name]),
            'promoters' => ReraPromoter::where('developer_entity_id', $e->id)->get(['id', 'name_on_portal', 'portal_promoter_ref'])
                ->map(fn ($p) => ['name' => $p->name_on_portal, 'ref' => $p->portal_promoter_ref]),
            'projects' => Project::where('promoter_entity_id', $e->id)->get(['id', 'name'])->map(fn ($p) => Arr::only($p->toArray(), ['id', 'name'])),
            'people' => PersonRole::where('developer_entity_id', $e->id)->with('person:id,full_name')->get()
                ->map(fn ($r) => ['name' => $r->person?->full_name, 'role' => str_replace('_', ' ', $r->role)]),
        ];
    }

    /** "Shivalik Jhanvi Infraspace LLP" → "Shivalik Jhanvi Infraspace" (a starting point; the reviewer decides). */
    private function suggestBrandName(DeveloperEntity $e): string
    {
        return trim(preg_replace('/\b(private limited|pvt\.? ?ltd\.?|limited|ltd\.?|llp|co\.?)\s*$/i', '', $e->legal_name));
    }
}
