<?php

namespace App\Domain\Developers;

use App\Domain\Score\ScoreCalculator;
use App\Enums\PublishState;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\DeveloperVerificationCheck;
use App\Models\Project;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Validation\ValidationException;

class DeveloperPublisher
{
    public function __construct(private TrackRecordService $trackRecords, private ScoreCalculator $scores) {}

    /** @return list<string> */
    public function blockers(Developer $developer): array
    {
        $blockers = [];

        if (! DeveloperEntity::where('developer_id', $developer->id)->exists()) {
            $blockers[] = 'Link at least one legal entity (RERA promoter) to this brand.';
        }

        if (blank($developer->short_description)) {
            $blockers[] = 'Add a short, factual description.';
        }

        $identity = DeveloperVerificationCheck::where('developer_id', $developer->id)
            ->where('check_type', 'developer_identity')
            ->value('status');

        if (! in_array($identity, ['verified', 'partially_verified'], true)) {
            $blockers[] = 'Complete the "Developer identity" verification check.';
        }

        return $blockers;
    }

    public function publish(Developer $developer, User $actor): void
    {
        if ($blockers = $this->blockers($developer)) {
            throw ValidationException::withMessages(['publish' => $blockers]);
        }

        $developer->update([
            'publish_state' => PublishState::Published,
            'published_at' => now(),
            'published_by' => $actor->id,
        ]);

        Audit::record('published', $developer);
        $this->trackRecords->refresh($developer);
        $this->scores->forDeveloper($developer);
    }

    /** Unpublishing a developer also hides its projects — a project page must never point to a hidden profile. */
    public function unpublish(Developer $developer, User $actor): void
    {
        $developer->update(['publish_state' => PublishState::Unpublished]);

        Project::where('developer_id', $developer->id)
            ->where('publish_state', PublishState::Published)
            ->get()
            ->each(fn (Project $p) => $p->update(['publish_state' => PublishState::Unpublished]));

        Audit::record('unpublished', $developer);
        $this->trackRecords->refresh($developer);
        $this->scores->forDeveloper($developer);
    }
}
