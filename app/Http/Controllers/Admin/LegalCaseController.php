<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LegalCaseOutcome;
use App\Enums\ReviewState;
use App\Enums\SourceKind;
use App\Http\Controllers\Admin\Concerns\SearchesLinkTargets;
use App\Http\Controllers\Controller;
use App\Models\Court;
use App\Models\Developer;
use App\Models\LegalCase;
use App\Models\LegalCaseEvent;
use App\Models\LegalCaseParty;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Court cases (requirements §8 "Records"): the case, who is on each side and what happened.
 * Parties are what tie a case to a developer entity, person or project, so a case is only
 * publishable once at least one party is linked and a neutral summary has been written.
 */
class LegalCaseController extends Controller
{
    use SearchesLinkTargets;

    public const STATUSES = ['pending', 'disposed', 'dismissed', 'withdrawn', 'transferred', 'unknown'];

    /** Who the case went against — the PUNJIRAM Score weights a decided case far above a pending one. */
    public const OUTCOMES = ['pending', 'against_developer', 'in_favour_of_developer', 'settled', 'unknown'];

    public const PARTY_ROLES = ['petitioner', 'respondent', 'complainant', 'opposite_party', 'appellant', 'applicant', 'other'];

    public const EVENT_TYPES = ['filing', 'hearing', 'adjournment', 'interim_order', 'order', 'judgment'];

    public const LINKABLE = ['developer', 'developer_entity', 'person', 'project'];

    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim($request->string('q')->value()),
            'status' => $request->string('status')->value(),
            'court' => $request->string('court')->value(),
            'state' => $request->string('state')->value(), // published | unpublished | pending
            'developer' => $request->string('developer')->value(),
        ];

        $scope = ctype_digit($filters['developer']) ? $this->developerScope((int) $filters['developer']) : null;

        $cases = LegalCase::query()
            ->when($filters['q'] !== '', fn ($q) => $q->where(fn ($w) => $w
                ->where('case_number', 'ilike', "%{$filters['q']}%")
                ->orWhere('cnr_number', 'ilike', "%{$filters['q']}%")
                ->orWhere('title', 'ilike', "%{$filters['q']}%")
                ->orWhereHas('parties', fn ($p) => $p->where('party_name_display', 'ilike', "%{$filters['q']}%"))
                ->orWhereHas('court', fn ($c) => $c->where('name', 'ilike', "%{$filters['q']}%"))))
            ->when($filters['status'] !== '', fn ($q) => $q->where('status', $filters['status']))
            ->when(ctype_digit($filters['court']), fn ($q) => $q->where('court_id', $filters['court']))
            ->when($filters['state'] === 'published', fn ($q) => $q->where('is_published', true))
            ->when($filters['state'] === 'unpublished', fn ($q) => $q->where('is_published', false))
            ->when($filters['state'] === 'pending', fn ($q) => $q->where('review_state', ReviewState::PendingReview))
            // A case belongs to a brand through its parties: the brand itself, one of its entities or one of its projects.
            ->when($scope !== null, fn ($q) => $q->whereHas('parties', fn ($p) => $p
                ->where(fn ($w) => $w->where('developer_id', $filters['developer'])
                    ->orWhereIn('developer_entity_id', $scope['entities'])
                    ->orWhereIn('project_id', $scope['projects']))))
            ->with('court:id,name')
            ->withCount(['parties', 'events'])
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (LegalCase $c) => [
                'id' => $c->id,
                'caseNumber' => $c->case_number,
                'title' => $c->title,
                'court' => $c->court?->name,
                'status' => $c->status,
                'filedOn' => $c->filed_on?->toDateString(),
                'nextHearingOn' => $c->next_hearing_on?->toDateString(),
                'isPublished' => $c->is_published,
                'reviewState' => $c->review_state->value,
                'parties' => $c->parties_count,
                'events' => $c->events_count,
            ]);

        return Inertia::render('admin/legal-cases/index', [
            'cases' => $cases,
            'filters' => $filters,
            'statuses' => self::STATUSES,
            'courts' => $this->courts(),
            'courtTypes' => CourtController::TYPES,
            'developers' => Developer::orderBy('brand_name')->get(['id', 'brand_name'])
                ->map(fn (Developer $d) => ['value' => (string) $d->id, 'label' => $d->brand_name]),
        ]);
    }

    public function show(Request $request, LegalCase $case): Response
    {
        $case->load(['court', 'parties', 'events' => fn ($q) => $q->orderByDesc('event_date')]);

        return Inertia::render('admin/legal-cases/show', [
            'case' => [
                'id' => $case->id,
                'court_id' => $case->court_id,
                'court' => $case->court?->name,
                'case_number' => $case->case_number,
                'cnr_number' => $case->cnr_number,
                'case_type' => $case->case_type,
                'title' => $case->title,
                'filed_on' => $case->filed_on?->toDateString(),
                'status' => $case->status,
                'outcome' => $case->outcome->value,
                'disposed_on' => $case->disposed_on?->toDateString(),
                'next_hearing_on' => $case->next_hearing_on?->toDateString(),
                'nature_summary' => $case->nature_summary,
                'source_url' => $case->source_url,
                'reviewState' => $case->review_state->value,
                'isPublished' => $case->is_published,
                'parties' => $case->parties->map(function (LegalCaseParty $p) {
                    $target = $this->partyTarget($p);

                    return [
                        'id' => $p->id,
                        'role' => $p->party_role,
                        'name' => $p->party_name_display,
                        'type' => $target['type'],
                        'label' => $target['label'],
                    ];
                }),
                'events' => $case->events->map(fn (LegalCaseEvent $e) => [
                    'id' => $e->id,
                    'date' => $e->event_date?->toDateString(),
                    'type' => $e->event_type,
                    'summary' => $e->summary,
                ]),
            ],
            'courts' => $this->courts(),
            'courtTypes' => CourtController::TYPES,
            'statuses' => self::STATUSES,
            'outcomes' => collect(self::OUTCOMES)->map(fn (string $o) => ['value' => $o, 'label' => LegalCaseOutcome::from($o)->label()])->all(),
            'partyRoles' => self::PARTY_ROLES,
            'eventTypes' => self::EVENT_TYPES,
            'targetTypes' => collect(self::LINKABLE)->map(fn (string $t) => ['value' => $t, 'label' => self::TARGET_TYPES[$t]])->all(),
            'targets' => fn () => $this->searchTargets($request, self::LINKABLE),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $case = LegalCase::create([
            ...$this->validated($request),
            'source_kind' => SourceKind::CourtRecord,
        ]);

        return redirect()->route('admin.legal-cases.show', $case)->with('success', 'Case added. Add the parties and what happened.');
    }

    public function update(Request $request, LegalCase $case): RedirectResponse
    {
        $case->update($this->validated($request, $case));

        return back()->with('success', 'Case saved.');
    }

    public function destroy(LegalCase $case): RedirectResponse
    {
        $case->parties()->delete();
        $case->events()->delete();
        $case->delete();

        return redirect()->route('admin.legal-cases.index')->with('success', 'Case deleted.');
    }

    public function publish(Request $request, LegalCase $case): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', Rule::in(['publish', 'unpublish'])],
        ]);

        if ($data['action'] === 'publish') {
            if ($case->parties()->doesntExist()) {
                return back()->with('error', 'Add at least one party before publishing — that is what links the case to a developer or project.');
            }

            if (blank($case->nature_summary)) {
                return back()->with('error', 'Write the neutral summary before publishing.');
            }
        }

        $case->update($data['action'] === 'publish'
            ? ['is_published' => true, 'review_state' => ReviewState::Approved, 'reviewed_by' => $request->user()->id, 'reviewed_at' => now()]
            : ['is_published' => false]);

        Audit::record($data['action'] === 'publish' ? 'published' : 'unpublished', $case, null, ['is_published' => $case->is_published]);

        return back()->with('success', "Case {$data['action']}ed.");
    }

    public function addParty(Request $request, LegalCase $case): RedirectResponse
    {
        $data = $request->validate([
            'party_role' => ['required', Rule::in(self::PARTY_ROLES)],
            'party_name_display' => ['required', 'string', 'max:255'],
            'linkable_type' => ['nullable', Rule::in(self::LINKABLE)],
            'linkable_id' => ['nullable', 'integer', 'required_with:linkable_type'],
        ]);

        $linkedTo = $data['linkable_type'] ?? null;

        $case->parties()->create([
            'party_role' => $data['party_role'],
            'party_name_display' => $data['party_name_display'],
            'developer_id' => $linkedTo === 'developer' ? $data['linkable_id'] : null,
            'developer_entity_id' => $linkedTo === 'developer_entity' ? $data['linkable_id'] : null,
            'person_id' => $linkedTo === 'person' ? $data['linkable_id'] : null,
            'project_id' => $linkedTo === 'project' ? $data['linkable_id'] : null,
        ]);

        return back()->with('success', 'Party added.');
    }

    public function removeParty(LegalCase $case, LegalCaseParty $party): RedirectResponse
    {
        abort_unless($party->legal_case_id === $case->id, 404);
        $party->delete();

        return back()->with('success', 'Party removed.');
    }

    public function addEvent(Request $request, LegalCase $case): RedirectResponse
    {
        $data = $request->validate([
            'event_date' => ['required', 'date'],
            'event_type' => ['required', Rule::in(self::EVENT_TYPES)],
            'summary' => ['nullable', 'string', 'max:1000'],
        ]);

        $case->events()->create($data);

        return back()->with('success', 'Hearing added.');
    }

    public function removeEvent(LegalCase $case, LegalCaseEvent $event): RedirectResponse
    {
        abort_unless($event->legal_case_id === $case->id, 404);
        $event->delete();

        return back()->with('success', 'Entry removed.');
    }

    /** @return array<string, mixed> */
    private function validated(Request $request, ?LegalCase $case = null): array
    {
        foreach (['cnr_number', 'case_type', 'title', 'nature_summary', 'source_url'] as $field) {
            $request->merge([$field => trim((string) $request->input($field)) ?: null]);
        }

        return $request->validate([
            'court_id' => ['required', Rule::exists('courts', 'id')],
            'case_number' => [
                'required', 'string', 'max:120',
                Rule::unique('legal_cases', 'case_number')->where('court_id', $request->integer('court_id'))->ignore($case),
            ],
            'cnr_number' => ['nullable', 'string', 'max:20', Rule::unique('legal_cases', 'cnr_number')->ignore($case)],
            'case_type' => ['nullable', 'string', 'max:80'],
            'title' => ['nullable', 'string', 'max:300'],
            'filed_on' => ['nullable', 'date', 'before_or_equal:today'],
            'status' => ['required', Rule::in(self::STATUSES)],
            'outcome' => ['sometimes', Rule::in(self::OUTCOMES)], // left alone when the form does not send it
            'disposed_on' => ['nullable', 'date', 'after_or_equal:filed_on'],
            'next_hearing_on' => ['nullable', 'date'],
            'nature_summary' => ['nullable', 'string', 'max:2000'],
            'source_url' => ['nullable', 'url', 'max:2000'],
        ], [
            'case_number.unique' => 'This court already has that case number.',
            'cnr_number.unique' => 'Another case already uses this CNR.',
        ]);
    }

    /** @return list<array{id: int, name: string, type: string}> */
    private function courts(): array
    {
        return Court::orderBy('name')->get(['id', 'name', 'court_type'])
            ->map(fn (Court $c) => ['id' => $c->id, 'name' => $c->name, 'type' => $c->court_type])->all();
    }

    /** @return array{type: string|null, label: string|null} */
    private function partyTarget(LegalCaseParty $party): array
    {
        return match (true) {
            $party->developer_id !== null => ['type' => 'developer', 'label' => $this->targetLabel('developer', (int) $party->developer_id)],
            $party->developer_entity_id !== null => ['type' => 'developer_entity', 'label' => $this->targetLabel('developer_entity', (int) $party->developer_entity_id)],
            $party->person_id !== null => ['type' => 'person', 'label' => $this->targetLabel('person', (int) $party->person_id)],
            $party->project_id !== null => ['type' => 'project', 'label' => $this->targetLabel('project', (int) $party->project_id)],
            default => ['type' => null, 'label' => null],
        };
    }
}
