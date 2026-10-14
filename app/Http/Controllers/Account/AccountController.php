<?php

namespace App\Http\Controllers\Account;

use App\Domain\Projects\SearchQuery;
use App\Enums\AccessLevel;
use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Http\Presenters\PublicPresenter;
use App\Models\Comparison;
use App\Models\Developer;
use App\Models\Document;
use App\Models\Lead;
use App\Models\Project;
use App\Models\SavedItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

/** Registered buyer pages (requirements §3 "Registered buyer"). */
class AccountController extends Controller
{
    public function saved(Request $request): Response
    {
        $saved = SavedItem::where('user_id', $request->user()->id)->latest('id')->get();

        $projects = SearchQuery::visible()->whereIn('projects.id', $saved->where('saveable_type', 'project')->pluck('saveable_id'))->with(PublicPresenter::CARD_WITH)->get();
        $developers = Developer::where('publish_state', PublishState::Published)->whereIn('id', $saved->where('saveable_type', 'developer')->pluck('saveable_id'))->with(['stats', 'media', 'hqCity:id,name'])->get();

        return Inertia::render('account/saved', [
            'projects' => PublicPresenter::projectCards($projects),
            'developers' => $developers->map(fn (Developer $d) => [...PublicPresenter::developerStrip($d), 'shortDescription' => $d->short_description, 'city' => $d->hqCity?->name])->values(),
        ]);
    }

    public function comparisons(Request $request): Response
    {
        $comparisons = Comparison::where('user_id', $request->user()->id)->latest('id')->limit(50)->get();
        $projectNames = Project::whereIn('id', $comparisons->where('compare_type', 'project')->pluck('item_ids')->flatten())->pluck('name', 'id');
        $developerNames = Developer::whereIn('id', $comparisons->where('compare_type', 'developer')->pluck('item_ids')->flatten())->pluck('brand_name', 'id');

        return Inertia::render('account/comparisons', [
            'comparisons' => $comparisons->map(fn (Comparison $c) => [
                'id' => $c->public_id,
                'type' => $c->compare_type,
                'names' => collect($c->item_ids)->map(fn ($id) => ($c->compare_type === 'project' ? $projectNames : $developerNames)[$id] ?? null)->filter()->values(),
                'createdAt' => $c->created_at?->toIso8601String(),
            ]),
        ]);
    }

    public function enquiries(Request $request): Response
    {
        $leads = Lead::where('user_id', $request->user()->id)->whereNull('duplicate_of_lead_id')
            ->with(['project:id,name,slug', 'siteVisit'])->latest('id')->get();

        return Inertia::render('account/enquiries', [
            'enquiries' => $leads->map(fn (Lead $l) => [
                'id' => $l->public_id,
                'type' => $l->lead_type,
                'project' => $l->project?->name,
                'projectSlug' => $l->project?->slug,
                'sentAt' => $l->created_at?->toIso8601String(),
                // Buyer-facing progress — internal sales stages stay internal.
                'progress' => match (true) {
                    in_array($l->status, ['closed_won', 'closed_lost', 'invalid', 'spam'], true) => 'Closed',
                    $l->siteVisit?->status === 'confirmed' => 'Site visit confirmed',
                    $l->delivered_at !== null => 'Shared with the developer',
                    default => 'Received by PUNJIRAM',
                },
                'visit' => $l->siteVisit ? [
                    'date' => $l->siteVisit->requested_date?->toDateString(),
                    'slot' => $l->siteVisit->requested_slot,
                    'confirmedFor' => $l->siteVisit->confirmed_for?->toIso8601String(),
                ] : null,
            ]),
        ]);
    }

    /** Documents marked "registered users" for the projects this buyer saved or enquired about. */
    public function documents(Request $request): Response
    {
        $user = $request->user();
        $projectIds = SavedItem::where('user_id', $user->id)->where('saveable_type', 'project')->pluck('saveable_id')
            ->merge(Lead::where('user_id', $user->id)->pluck('project_id'))->unique();
        $visible = SearchQuery::visible()->whereIn('projects.id', $projectIds)->pluck('projects.name', 'projects.id');

        $documents = Document::query()
            ->where('documentable_type', 'project')
            ->whereIn('documentable_id', $visible->keys())
            ->whereIn('access_level', [AccessLevel::Public, AccessLevel::RegisteredUser])
            ->where('is_published', true)
            ->with('documentType:id,name')
            ->latest('id')->get();

        return Inertia::render('account/documents', [
            'documents' => $documents->map(fn (Document $d) => [
                'title' => $d->title,
                'type' => $d->documentType?->name,
                'project' => $visible[$d->documentable_id] ?? null,
                'url' => $d->path ? Storage::disk($d->disk)->temporaryUrl($d->path, now()->addMinutes(10)) : $d->external_url,
                'verification' => $d->verification_status->value,
            ]),
        ]);
    }
}
