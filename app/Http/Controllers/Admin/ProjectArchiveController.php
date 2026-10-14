<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PublishState;
use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/** Archives (soft-deletes) and restores projects. A live project must be unpublished first. */
class ProjectArchiveController extends Controller
{
    public function archive(Request $request, Project $project): RedirectResponse
    {
        abort_unless($request->user()->can('projects.manage'), 403);

        if ($project->publish_state === PublishState::Published) {
            $message = "{$project->name} is live. Unpublish it before archiving.";

            return back()->withErrors(['archive' => $message])->with('error', $message);
        }

        $project->delete(); // audited as "deleted" by the Auditable trait

        return to_route('admin.projects.index')->with('success', "{$project->name} archived. It can be restored later.");
    }

    public function restore(Request $request, Project $project): RedirectResponse
    {
        abort_unless($request->user()->can('projects.manage'), 403);

        if (! $project->trashed()) {
            return back()->with('error', "{$project->name} is not archived.");
        }

        $project->restore();
        Audit::record('restored', $project);

        return to_route('admin.projects.edit', $project)->with('success', "{$project->name} restored as {$project->publish_state->value}.");
    }
}
