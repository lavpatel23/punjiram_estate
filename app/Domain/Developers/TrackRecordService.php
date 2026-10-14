<?php

namespace App\Domain\Developers;

use App\Enums\AccessLevel;
use App\Enums\ProjectStatus;
use App\Enums\PublishState;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\DeveloperStat;
use App\Models\Document;
use App\Models\LegalCaseParty;
use App\Models\Project;
use App\Models\PublicRecordLink;
use App\Models\ReraComplaint;
use App\Models\ReraOrder;
use App\Models\ReraRegistration;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;

/**
 * Computes a developer's public track record into developer_stats (replaces the SQL views).
 *
 * Rules (DESIGN §3, requirements §5):
 *  - only PUBLISHED projects count, so unreviewed imports never reach the public numbers;
 *  - on time  = actual completion ≤ ORIGINAL RERA completion date;
 *  - currently delayed = ongoing/extended and the original completion date has passed;
 *  - projects without a RERA registration (pre-2017) count in totals but not in on-time/delay;
 *  - complaints, orders, cases and records count only when published, across every legal entity of the brand.
 */
class TrackRecordService
{
    public function refreshAll(): int
    {
        $count = 0;

        Developer::query()->select('id')->chunkById(200, function ($developers) use (&$count) {
            foreach ($developers as $developer) {
                $this->refresh($developer);
                $count++;
            }
        });

        return $count;
    }

    public function refresh(Developer $developer): DeveloperStat
    {
        $today = CarbonImmutable::today();

        $projects = Project::query()
            ->where('developer_id', $developer->id)
            ->where('publish_state', PublishState::Published)
            ->get(['id', 'status', 'total_units', 'city_id']);

        $registrations = ReraRegistration::query()
            ->whereIn('project_id', $projects->pluck('id'))
            ->where('is_primary', true)
            ->get(['id', 'project_id', 'registration_date', 'original_completion_date', 'actual_completion_date', 'extension_count'])
            ->keyBy('project_id');

        $stats = [
            'total_projects' => $projects->count(),
            'completed' => 0, 'ongoing' => 0, 'upcoming' => 0, 'extended' => 0, 'lapsed_or_revoked' => 0,
            'completed_on_time' => 0, 'completed_after_original_date' => 0, 'projects_ever_extended' => 0, 'currently_delayed' => 0,
            'total_units' => 0, 'units_delivered' => 0,
            'rera_registrations' => $registrations->count(),
            'cities_present' => $projects->pluck('city_id')->unique()->count(),
        ];
        $completedDelays = [];

        foreach ($projects as $project) {
            $status = $project->status;
            $reg = $registrations->get($project->id);
            $original = $reg?->original_completion_date;
            $actual = $reg?->actual_completion_date;

            match ($status) {
                ProjectStatus::Completed => $stats['completed']++,
                ProjectStatus::Ongoing => $stats['ongoing']++,
                ProjectStatus::Upcoming => $stats['upcoming']++,
                ProjectStatus::Extended => $stats['extended']++,
                ProjectStatus::Lapsed, ProjectStatus::Revoked => $stats['lapsed_or_revoked']++,
                default => null,
            };

            $stats['total_units'] += (int) $project->total_units;

            if ($reg && $reg->extension_count > 0) {
                $stats['projects_ever_extended']++;
            }

            if ($status === ProjectStatus::Completed) {
                $stats['units_delivered'] += (int) $project->total_units;

                if ($original && $actual) {
                    $actual->lte($original) ? $stats['completed_on_time']++ : $stats['completed_after_original_date']++;
                    $completedDelays[] = max(0, (int) $original->diffInDays($actual, false));
                }
            }

            if (in_array($status, [ProjectStatus::Ongoing, ProjectStatus::Extended], true) && $original && $original->lt($today)) {
                $stats['currently_delayed']++;
            }
        }

        $entityIds = DeveloperEntity::where('developer_id', $developer->id)->pluck('id');
        $projectIds = $projects->pluck('id');
        $registrationIds = $registrations->pluck('id');

        $complaints = ReraComplaint::query()->where('is_published', true)
            ->where(fn (Builder $q) => $q->whereIn('developer_entity_id', $entityIds)->orWhereIn('project_id', $projectIds));

        $stats += [
            'avg_delay_days_completed' => $completedDelays ? round(array_sum($completedDelays) / count($completedDelays), 1) : null,
            'rera_complaints_total' => (clone $complaints)->count(),
            'rera_complaints_pending' => (clone $complaints)->whereNotIn('status', ['disposed', 'withdrawn', 'settled'])->count(),
            'rera_orders_total' => ReraOrder::query()->where('is_published', true)
                ->where(fn (Builder $q) => $q->whereIn('developer_entity_id', $entityIds)->orWhereIn('rera_registration_id', $registrationIds))
                ->count(),
            'legal_cases_total' => LegalCaseParty::query()
                ->where(fn (Builder $q) => $q->where('developer_id', $developer->id)
                    ->orWhereIn('developer_entity_id', $entityIds)
                    ->orWhereIn('project_id', $projectIds))
                ->whereHas('legalCase', fn (Builder $q) => $q->where('is_published', true))
                ->distinct()->count('legal_case_id'),
            'public_records_total' => PublicRecordLink::query()
                ->where(fn (Builder $q) => $q
                    ->where(fn ($q) => $q->where('linkable_type', 'developer')->where('linkable_id', $developer->id))
                    ->orWhere(fn ($q) => $q->where('linkable_type', 'developer_entity')->whereIn('linkable_id', $entityIds))
                    ->orWhere(fn ($q) => $q->where('linkable_type', 'project')->whereIn('linkable_id', $projectIds)))
                ->whereHas('publicRecord', fn (Builder $q) => $q->where('is_published', true))
                ->distinct()->count('public_record_id'),
            'public_documents_total' => Document::query()
                ->where('is_published', true)
                ->where('access_level', AccessLevel::Public)
                ->where(fn (Builder $q) => $q
                    ->where(fn ($q) => $q->where('documentable_type', 'developer')->where('documentable_id', $developer->id))
                    ->orWhere(fn ($q) => $q->where('documentable_type', 'developer_entity')->whereIn('documentable_id', $entityIds))
                    ->orWhere(fn ($q) => $q->where('documentable_type', 'project')->whereIn('documentable_id', $projectIds)))
                ->count(),
            'first_project_year' => $registrations->pluck('registration_date')->filter()->min()?->year,
            'computed_at' => now(),
        ];

        return DeveloperStat::updateOrCreate(['developer_id' => $developer->id], $stats);
    }
}
