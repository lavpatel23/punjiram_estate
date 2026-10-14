<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Models\Developer;
use App\Models\Lead;
use App\Models\Project;
use App\Models\ReraFieldChange;
use App\Models\ReviewQueue;
use App\Models\ScrapeRun;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $openReview = ReviewQueue::query()->whereIn('status', ['open', 'in_progress', 'needs_info']);
        $lastRun = ScrapeRun::query()->latest('id')->first();

        return Inertia::render('admin/dashboard', [
            'kpis' => [
                'publishedProjects' => Project::where('publish_state', PublishState::Published)->count(),
                'draftProjects' => Project::where('publish_state', '!=', PublishState::Published)->count(),
                'publishedDevelopers' => Developer::where('publish_state', PublishState::Published)->count(),
                'openReviewItems' => (clone $openReview)->count(),
                'newLeads7d' => Lead::where('created_at', '>=', now()->subDays(7))->count(),
                'significantChanges' => ReraFieldChange::where('is_significant', true)->whereNull('acknowledged_at')->count(),
            ],
            'lastImport' => $lastRun ? [
                'type' => $lastRun->run_type,
                'status' => $lastRun->status,
                'finishedAt' => $lastRun->finished_at?->toIso8601String(),
                'itemsNew' => $lastRun->items_new,
                'itemsChanged' => $lastRun->items_changed,
                'itemsFailed' => $lastRun->items_failed,
            ] : null,
            'myQueue' => (clone $openReview)
                ->where('assigned_to', $request->user()->id)
                ->orderBy('priority')
                ->oldest()
                ->limit(10)
                ->get(['id', 'queue', 'priority', 'status', 'due_at', 'created_at'])
                ->map(fn (ReviewQueue $item) => [
                    'id' => $item->id,
                    'queue' => $item->queue,
                    'priority' => $item->priority,
                    'status' => $item->status,
                    'dueAt' => $item->due_at?->toIso8601String(),
                    'createdAt' => $item->created_at?->toIso8601String(),
                ]),
        ]);
    }
}
