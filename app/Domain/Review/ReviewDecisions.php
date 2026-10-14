<?php

namespace App\Domain\Review;

use App\Domain\Developers\TrackRecordService;
use App\Enums\ReviewState;
use App\Enums\VerificationStatus;
use App\Models\ReraFieldChange;
use App\Models\ReraRegistration;
use App\Models\ReviewAction;
use App\Models\ReviewQueue;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Every review decision goes through here so the rules hold everywhere:
 *  - a reason is required to reject or ask for information;
 *  - the person who started an import cannot approve its RERA records or changes;
 *  - each action is written to review_actions and audit_logs.
 */
class ReviewDecisions
{
    public const OPEN_STATUSES = ['open', 'in_progress', 'needs_info'];

    public function __construct(private TrackRecordService $trackRecords) {}

    public function canReview(User $user, ReviewQueue $item): bool
    {
        return $user->can('review.'.$item->queue);
    }

    public function assign(ReviewQueue $item, User $actor, ?User $assignee): void
    {
        $this->guardOpen($item);

        $item->forceFill([
            'assigned_to' => $assignee?->id,
            'status' => $assignee && $item->status === 'open' ? 'in_progress' : $item->status,
        ])->save();

        $this->log($item, $actor, 'assign', $assignee ? "Assigned to {$assignee->name}" : 'Unassigned');
    }

    public function comment(ReviewQueue $item, User $actor, string $comment): void
    {
        $this->log($item, $actor, 'comment', $comment);
    }

    public function requestInfo(ReviewQueue $item, User $actor, string $reason): void
    {
        $this->guardOpen($item);
        $this->requireReason($reason);

        $item->forceFill(['status' => 'needs_info', 'decision_reason' => $reason])->save();
        $this->log($item, $actor, 'request_info', $reason);
    }

    public function approve(ReviewQueue $item, User $actor, ?string $comment = null): void
    {
        $this->guardOpen($item);
        $this->guardSeparationOfDuties($item, $actor);

        DB::transaction(function () use ($item, $actor, $comment) {
            match ($item->queue) {
                'rera_import' => $this->approveReraImport($item, $actor),
                'rera_change' => $this->approveReraChange($item, $actor),
                'entity_match' => $this->requireMapped($item),
                default => null,
            };

            $this->close($item, $actor, 'approved', $comment);
            $this->log($item, $actor, 'approve', $comment);
        });
    }

    public function reject(ReviewQueue $item, User $actor, string $reason): void
    {
        $this->guardOpen($item);
        $this->requireReason($reason);

        DB::transaction(function () use ($item, $actor, $reason) {
            if ($item->queue === 'rera_import' && $item->reviewable instanceof ReraRegistration) {
                $item->reviewable->forceFill([
                    'review_state' => ReviewState::Rejected,
                    'verification_status' => VerificationStatus::Rejected,
                ])->save();
            }

            $this->close($item, $actor, 'rejected', $reason);
            $this->log($item, $actor, 'reject', $reason);
        });
    }

    /** Closes the open item for a record once the underlying action has been done elsewhere (e.g. brand mapping). */
    public function closeFor(string $queue, $reviewable, User $actor, string $comment): void
    {
        $item = ReviewQueue::where('queue', $queue)
            ->where('reviewable_type', $reviewable->getMorphClass())
            ->where('reviewable_id', $reviewable->getKey())
            ->where('is_open', true)
            ->first();

        if ($item) {
            $this->close($item, $actor, 'approved', $comment);
            $this->log($item, $actor, 'approve', $comment);
        }
    }

    private function approveReraImport(ReviewQueue $item, User $actor): void
    {
        /** @var ReraRegistration $registration */
        $registration = $item->reviewable;

        $registration->forceFill([
            'review_state' => ReviewState::Approved,
            'verification_status' => VerificationStatus::Verified,
            'verified_by' => $actor->id,
            'last_verified_at' => now(),
        ])->save();

        Audit::record('verified', $registration, null, ['verification_status' => 'verified']);
    }

    /** Accept the portal's changes: acknowledge them and bring the project's status in line. */
    private function approveReraChange(ReviewQueue $item, User $actor): void
    {
        /** @var ReraRegistration $registration */
        $registration = $item->reviewable;

        ReraFieldChange::where('rera_registration_id', $registration->id)
            ->whereNull('acknowledged_at')
            ->update(['acknowledged_by' => $actor->id, 'acknowledged_at' => now()]);

        $registration->forceFill(['last_verified_at' => now(), 'verified_by' => $actor->id])->save();

        $project = $registration->project_id ? $registration->project()->first() : null;

        if ($project && $registration->normalized_status && $project->status !== $registration->normalized_status) {
            $project->update(['status' => $registration->normalized_status]);
        }

        if ($project?->developer_id) {
            $this->trackRecords->refresh($project->developer()->first());
        }
    }

    private function requireMapped(ReviewQueue $item): void
    {
        if (! $item->reviewable?->developer_id) {
            throw ValidationException::withMessages(['decision' => 'Link this legal entity to a developer brand first.']);
        }
    }

    /** Requirements §3: no single person both imports and approves sensitive records. */
    private function guardSeparationOfDuties(ReviewQueue $item, User $actor): void
    {
        if (! in_array($item->queue, ['rera_import', 'rera_change'], true) || ! $item->reviewable instanceof ReraRegistration) {
            return;
        }

        $importer = $item->reviewable->latestSnapshot()->with('scrapeRun')->first()?->scrapeRun?->triggered_by;

        if ($importer !== null && $importer === $actor->id) {
            throw new AuthorizationException('You started this import, so another reviewer must approve it.');
        }
    }

    private function guardOpen(ReviewQueue $item): void
    {
        if (! in_array($item->status, self::OPEN_STATUSES, true)) {
            throw ValidationException::withMessages(['decision' => 'This item is already closed.']);
        }
    }

    private function requireReason(string $reason): void
    {
        if (mb_strlen(trim($reason)) < 5) {
            throw ValidationException::withMessages(['reason' => 'Please give a reason (at least 5 characters).']);
        }
    }

    private function close(ReviewQueue $item, User $actor, string $status, ?string $reason): void
    {
        $item->forceFill([
            'status' => $status,
            'is_open' => null,
            'closed_at' => now(),
            'closed_by' => $actor->id,
            'decision_reason' => $reason ?: $item->decision_reason,
        ])->save();
    }

    private function log(ReviewQueue $item, User $actor, string $action, ?string $comment): void
    {
        ReviewAction::create([
            'review_queue_id' => $item->id,
            'actor_user_id' => $actor->id,
            'action' => $action,
            'comment' => $comment,
        ]);

        Audit::record('review_'.$action, $item, null, array_filter(['queue' => $item->queue, 'status' => $item->status, 'comment' => $comment]));
    }
}
