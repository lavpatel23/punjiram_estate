<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Projects\SearchFieldsSync;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProjectConfigurationRequest;
use App\Models\Project;
use App\Models\ProjectConfiguration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ProjectConfigurationController extends Controller
{
    public function __construct(private SearchFieldsSync $searchFields) {}

    public function store(ProjectConfigurationRequest $request, Project $project): RedirectResponse
    {
        ProjectConfiguration::create($request->validated() + [
            'project_id' => $project->id,
            'verification_status' => VerificationStatus::DeveloperProvided,
            'sort_order' => ProjectConfiguration::where('project_id', $project->id)->max('sort_order') + 1,
        ]);
        $this->searchFields->sync($project);

        return back()->with('success', 'Configuration added.');
    }

    public function update(ProjectConfigurationRequest $request, Project $project, ProjectConfiguration $configuration): RedirectResponse
    {
        abort_unless($configuration->project_id === $project->id, 404);
        $configuration->update($request->validated());
        $this->searchFields->sync($project);

        return back()->with('success', 'Configuration saved.');
    }

    public function destroy(Request $request, Project $project, ProjectConfiguration $configuration): RedirectResponse
    {
        abort_unless($request->user()->can('projects.manage') && $configuration->project_id === $project->id, 403);
        $configuration->delete();
        $this->searchFields->sync($project);

        return back()->with('success', 'Configuration removed.');
    }
}
