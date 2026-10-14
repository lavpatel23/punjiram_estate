<?php

namespace App\Domain\Projects;

use App\Domain\Developers\TrackRecordService;
use App\Enums\PublishState;
use App\Enums\ReviewState;
use App\Models\Media;
use App\Models\Project;
use App\Models\ReraRegistration;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Validation\ValidationException;

/** Publishing rules for projects (IMPLEMENTATION_PLAN §2.5 "Publish guard"). */
class ProjectPublisher
{
    public function __construct(private TrackRecordService $trackRecords) {}

    /** @return list<string> human-readable reasons the project can't be published yet */
    public function blockers(Project $project): array
    {
        $blockers = [];
        $developer = $project->developer_id ? $project->developer()->first() : null;

        if (! $developer) {
            $blockers[] = 'Link the project to a developer brand.';
        } elseif ($developer->publish_state !== PublishState::Published) {
            $blockers[] = "Publish the developer ({$developer->brand_name}) first — every project links to its developer profile.";
        }

        if (! $project->locality_id) {
            $blockers[] = 'Choose the locality.';
        }

        $registration = ReraRegistration::where('project_id', $project->id)->where('is_primary', true)->first();

        if (! $registration) {
            $blockers[] = 'Only RERA-registered projects can be listed — no RERA registration is linked.';
        } elseif ($registration->review_state !== ReviewState::Approved) {
            $blockers[] = 'Approve the RERA import in the review queue.';
        }

        $hasImage = Media::where('mediable_type', $project->getMorphClass())
            ->where('mediable_id', $project->id)
            ->whereIn('collection', ['gallery', 'exterior', 'cover'])
            ->exists();

        if (! $hasImage) {
            $blockers[] = 'Add at least one gallery image.';
        }

        return $blockers;
    }

    public function publish(Project $project, User $actor): void
    {
        if ($blockers = $this->blockers($project)) {
            throw ValidationException::withMessages(['publish' => $blockers]);
        }

        $project->update([
            'publish_state' => PublishState::Published,
            'published_at' => now(),
            'published_by' => $actor->id,
        ]);

        Audit::record('published', $project);
        $this->trackRecords->refresh($project->developer()->first());
    }

    public function unpublish(Project $project, User $actor): void
    {
        $project->update(['publish_state' => PublishState::Unpublished]);

        Audit::record('unpublished', $project);

        if ($project->developer_id) {
            $this->trackRecords->refresh($project->developer()->first());
        }
    }
}
