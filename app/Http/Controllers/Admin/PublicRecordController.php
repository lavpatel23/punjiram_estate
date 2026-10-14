<?php

namespace App\Http\Controllers\Admin;

use App\Enums\RecordImpact;
use App\Enums\ReviewState;
use App\Http\Controllers\Admin\Concerns\SearchesLinkTargets;
use App\Http\Controllers\Controller;
use App\Models\Developer;
use App\Models\PublicRecord;
use App\Models\PublicRecordLink;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Public records (requirements §8 "Records"): news, notices and regulatory actions about a
 * developer, entity or project. The summary is written by an admin — never copied article
 * text — and nothing reaches the public site until it is published here.
 */
class PublicRecordController extends Controller
{
    use SearchesLinkTargets;

    public const TYPES = [
        'news', 'public_notice', 'government_notification', 'regulatory_action',
        'auction_notice', 'press_release', 'rera_notice', 'court_reference', 'other',
    ];

    public const LINKABLE = ['developer', 'developer_entity', 'project', 'person'];

    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim($request->string('q')->value()),
            'type' => $request->string('type')->value(),
            'state' => $request->string('state')->value(), // published | unpublished | pending | rejected
            'developer' => $request->string('developer')->value(),
            'impact' => $request->string('impact')->value(),
        ];

        $scope = ctype_digit($filters['developer']) ? $this->developerScope((int) $filters['developer']) : null;

        $records = PublicRecord::query()
            ->when($filters['q'] !== '', fn ($q) => $q->where(fn ($w) => $w
                ->where('title', 'ilike', "%{$filters['q']}%")
                ->orWhere('source_name', 'ilike', "%{$filters['q']}%")
                ->orWhere('summary', 'ilike', "%{$filters['q']}%")))
            ->when($filters['type'] !== '', fn ($q) => $q->where('record_type', $filters['type']))
            ->when($filters['impact'] !== '', fn ($q) => $q->where('impact', $filters['impact']))
            ->when($filters['state'] === 'published', fn ($q) => $q->where('is_published', true))
            ->when($filters['state'] === 'unpublished', fn ($q) => $q->where('is_published', false))
            ->when($filters['state'] === 'pending', fn ($q) => $q->where('review_state', ReviewState::PendingReview))
            ->when($filters['state'] === 'rejected', fn ($q) => $q->where('review_state', ReviewState::Rejected))
            ->when($scope !== null, fn ($q) => $q->whereHas('links', fn ($l) => $l
                ->where(fn ($w) => $w
                    ->where(fn ($d) => $d->where('linkable_type', 'developer')->where('linkable_id', $filters['developer']))
                    ->orWhere(fn ($d) => $d->where('linkable_type', 'developer_entity')->whereIn('linkable_id', $scope['entities']))
                    ->orWhere(fn ($d) => $d->where('linkable_type', 'project')->whereIn('linkable_id', $scope['projects'])))))
            ->with(['links', 'reviewedBy:id,name'])
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (PublicRecord $r) => [
                'id' => $r->id,
                'type' => $r->record_type,
                'impact' => $r->impact->value,
                'title' => $r->title,
                'summary' => $r->summary,
                'sourceName' => $r->source_name,
                'sourceUrl' => $r->source_url,
                'publishedOn' => $r->published_on?->toDateString(),
                'language' => $r->language,
                'reviewState' => $r->review_state->value,
                'rejectionReason' => $r->rejection_reason,
                'isPublished' => $r->is_published,
                'reviewedBy' => $r->reviewedBy?->name,
                'links' => $r->links->map(fn (PublicRecordLink $l) => [
                    'id' => $l->id,
                    'type' => $l->linkable_type,
                    'relevance' => $l->relevance,
                    'label' => $this->targetLabel($l->linkable_type, (int) $l->linkable_id),
                ]),
            ]);

        return Inertia::render('admin/public-records/index', [
            'records' => $records,
            'filters' => $filters,
            'types' => self::TYPES,
            'developers' => Developer::orderBy('brand_name')->get(['id', 'brand_name'])
                ->map(fn (Developer $d) => ['value' => (string) $d->id, 'label' => $d->brand_name]),
            'targetTypes' => collect(self::LINKABLE)->map(fn (string $t) => ['value' => $t, 'label' => self::TARGET_TYPES[$t]])->all(),
            'targets' => fn () => $this->searchTargets($request, self::LINKABLE),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $record = PublicRecord::create($this->validated($request));

        return back()->with('success', "“{$record->title}” added. Publish it once the summary has been checked.");
    }

    public function update(Request $request, PublicRecord $record): RedirectResponse
    {
        $record->update($this->validated($request, $record));

        return back()->with('success', 'Record saved.');
    }

    public function destroy(PublicRecord $record): RedirectResponse
    {
        $record->delete();

        return back()->with('success', "“{$record->title}” deleted.");
    }

    /** Publish, unpublish or reject — the only way a record reaches (or leaves) the public site. */
    public function publish(Request $request, PublicRecord $record): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', Rule::in(['publish', 'unpublish', 'reject'])],
            'reason' => ['required_if:action,reject', 'nullable', 'string', 'max:1000'],
        ]);

        if ($data['action'] === 'publish' && $record->links()->doesntExist()) {
            return back()->with('error', 'Link the record to a developer, entity or project before publishing it.');
        }

        $record->update(match ($data['action']) {
            'publish' => [
                'is_published' => true,
                'review_state' => ReviewState::Approved,
                'rejection_reason' => null,
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ],
            'unpublish' => ['is_published' => false],
            'reject' => [
                'is_published' => false,
                'review_state' => ReviewState::Rejected,
                'rejection_reason' => $data['reason'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ],
        });

        Audit::record(match ($data['action']) {
            'publish' => 'published',
            'unpublish' => 'unpublished',
            'reject' => 'rejected',
        }, $record, null, ['review_state' => $record->review_state->value, 'is_published' => $record->is_published]);

        return back()->with('success', "“{$record->title}” {$data['action']}ed.");
    }

    public function link(Request $request, PublicRecord $record): RedirectResponse
    {
        $data = $request->validate([
            'linkable_type' => ['required', Rule::in(self::LINKABLE)],
            'linkable_id' => ['required', 'integer'],
            'relevance' => ['required', Rule::in(['primary', 'mentioned'])],
        ]);

        if ($this->targetLabel($data['linkable_type'], (int) $data['linkable_id']) === '') {
            return back()->with('error', 'That record no longer exists.');
        }

        $record->links()->updateOrCreate(
            ['linkable_type' => $data['linkable_type'], 'linkable_id' => $data['linkable_id']],
            ['relevance' => $data['relevance']],
        );

        return back()->with('success', 'Linked.');
    }

    public function unlink(PublicRecord $record, PublicRecordLink $link): RedirectResponse
    {
        abort_unless($link->public_record_id === $record->id, 404);
        $link->delete();

        return back()->with('success', 'Link removed.');
    }

    /** @return array<string, mixed> */
    private function validated(Request $request, ?PublicRecord $record = null): array
    {
        return $request->validate([
            'record_type' => ['required', Rule::in(self::TYPES)],
            'impact' => ['sometimes', Rule::in(RecordImpact::values())], // defaults to neutral in the database
            'title' => ['required', 'string', 'max:300'],
            'summary' => ['required', 'string', 'min:20', 'max:2000'],
            'source_name' => ['required', 'string', 'max:150'],
            'source_url' => ['required', 'url', 'max:2000', Rule::unique('public_records', 'source_url')->ignore($record)],
            'published_on' => ['nullable', 'date', 'before_or_equal:today'],
            'language' => ['required', Rule::in(['en', 'gu', 'hi'])],
        ], [
            'summary.min' => 'Write a neutral summary in your own words — at least a sentence.',
            'source_url.unique' => 'This source is already recorded.',
        ]);
    }
}
