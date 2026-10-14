<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Models\Developer;
use App\Models\GujreraProject;
use App\Models\Project;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The data-entry desk: add a developer or a project, and see what the drafts still need before a
 * reviewer can publish them. Nothing here publishes anything.
 */
class DataEntryController extends Controller
{
    public function index(Request $request): Response
    {
        $drafts = Project::query()->where('publish_state', '!=', PublishState::Published);

        return Inertia::render('admin/data-entry/index', [
            'kpis' => [
                'addedToday' => Project::where('data_origin', 'admin_created')->where('created_at', '>=', now()->startOfDay())->count(),
                'addedThisWeek' => Project::where('data_origin', 'admin_created')->where('created_at', '>=', now()->subDays(7))->count(),
                'drafts' => (clone $drafts)->count(),
                'waitingInGujrera' => GujreraProject::whereNull('imported_at')->count(),
            ],
            // Each line names the one thing stopping the draft, so the desk works a list, not a hunt.
            'gaps' => [
                'developer' => (clone $drafts)->whereNull('developer_id')->count(),
                'locality' => (clone $drafts)->whereNull('locality_id')->count(),
                'rera' => (clone $drafts)->whereDoesntHave('reraRegistrations')->count(),
                'images' => (clone $drafts)->whereDoesntHave('media')->count(),
            ],
            'recent' => (clone $drafts)
                ->where('data_origin', 'admin_created')
                ->with(['developer:id,brand_name', 'city:id,name'])
                ->withCount('reraRegistrations')
                ->latest('id')
                ->limit(12)
                ->get()
                ->map(fn (Project $p) => [
                    'id' => $p->id,
                    'name' => $p->name,
                    'developer' => $p->developer?->brand_name,
                    'city' => $p->city?->name,
                    'createdAt' => $p->created_at?->toIso8601String(),
                    'missing' => array_values(array_filter([
                        $p->developer_id ? null : 'developer',
                        $p->locality_id ? null : 'locality',
                        $p->rera_registrations_count ? null : 'RERA link',
                    ])),
                ]),
            'developersWithoutProjects' => Developer::whereDoesntHave('projects')->orderByDesc('id')->limit(8)
                ->get(['id', 'brand_name'])
                ->map(fn (Developer $d) => ['id' => $d->id, 'name' => $d->brand_name]),
        ]);
    }
}
