<?php

namespace App\Http\Controllers\Admin;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProjectAmenityController extends Controller
{
    public function update(Request $request, Project $project): RedirectResponse
    {
        abort_unless($request->user()->can('projects.manage'), 403);
        $ids = collect($request->validate([
            'amenity_ids' => ['present', 'array'],
            'amenity_ids.*' => ['integer', 'exists:amenities,id'],
        ])['amenity_ids'])->unique();

        DB::transaction(function () use ($project, $ids) {
            $current = DB::table('project_amenities')->where('project_id', $project->id)->pluck('amenity_id');

            DB::table('project_amenities')->where('project_id', $project->id)->whereNotIn('amenity_id', $ids)->delete();

            $now = now();
            DB::table('project_amenities')->insertOrIgnore($ids->diff($current)->map(fn ($id) => [
                'project_id' => $project->id,
                'amenity_id' => $id,
                'status' => 'planned',
                'source_kind' => SourceKind::DeveloperDocument->value,
                'verification_status' => VerificationStatus::DeveloperProvided->value,
                'created_at' => $now,
                'updated_at' => $now,
            ])->values()->all());

            Audit::record('amenities_updated', $project, ['amenity_ids' => $current->values()->all()], ['amenity_ids' => $ids->values()->all()]);
        });

        return back()->with('success', 'Amenities saved.');
    }
}
