<?php

namespace App\Domain\Score;

use App\Enums\AccessLevel;
use App\Enums\PublishState;
use App\Models\Developer;
use App\Models\DeveloperContact;
use App\Models\DeveloperEntity;
use App\Models\DeveloperStat;
use App\Models\DeveloperVerificationCheck;
use App\Models\Document;
use App\Models\Media;
use App\Models\PersonRole;
use App\Models\Project;
use App\Models\ProjectConfiguration;
use App\Models\ProjectPaymentPlan;
use App\Models\ReraRegistration;
use Illuminate\Support\Facades\DB;

/**
 * Raw inputs for the base criteria of the Developer Score (SCORE.md §3). Everything comes from
 * `developer_stats` and published rows; nothing is invented, and a criterion the developer has no
 * data for is returned as not applicable so it leaves the calculation entirely.
 */
class DeveloperInputs
{
    /** The eight checks in `developer_verification_checks`. */
    private const CHECK_TYPES = 8;

    /**
     * @return array<string, array{applicable: bool, value: mixed, raw: string, explanation: string, evidence: array<string, mixed>}>
     */
    public function for(Developer $developer): array
    {
        $stats = DeveloperStat::find($developer->id) ?? new DeveloperStat;
        $projects = Project::where('developer_id', $developer->id)->where('publish_state', PublishState::Published)->get();
        $registrations = ReraRegistration::whereIn('project_id', $projects->pluck('id'))->where('is_primary', true)->get();
        $entityIds = DeveloperEntity::where('developer_id', $developer->id)->pluck('id');

        $qpr = [$registrations->sum('qpr_complied_count'), $registrations->sum('qpr_required_count')];
        $annual = [$registrations->sum('annual_complied_count'), $registrations->sum('annual_required_count')];

        $identity = $this->identityChecklist($developer, $entityIds);
        $information = $this->projectInformation($projects);
        $checksPassed = DeveloperVerificationCheck::where('developer_id', $developer->id)
            ->whereIn('status', ['verified', 'not_applicable'])->count();
        $documents = Document::where('is_published', true)->where('access_level', AccessLevel::Public)
            ->where(fn ($q) => $q->where(fn ($w) => $w->where('documentable_type', 'developer')->where('documentable_id', $developer->id))
                ->orWhere(fn ($w) => $w->where('documentable_type', 'developer_entity')->whereIn('documentable_id', $entityIds)))
            ->count();

        $completed = (int) $stats->completed;
        $ongoing = (int) $stats->ongoing;
        $regs = (int) $stats->rera_registrations;
        $delay = $stats->avg_delay_days_completed !== null ? (float) $stats->avg_delay_days_completed : null;

        return [
            'on_time_delivery' => $this->input(
                $completed >= 1,
                [(float) $stats->completed_on_time, (float) $completed],
                "{$stats->completed_on_time} of {$completed}",
                "{$stats->completed_on_time} of {$completed} completed ".$this->plural($completed, 'project')
                    .' finished on or before the original RERA completion date.',
                ['registrations' => $registrations->pluck('id')->all()],
                'No completed project yet, so there is no delivery record to read.',
            ),
            'delay_magnitude' => $this->input(
                $completed >= 1 && $delay !== null,
                $delay ?? 0.0,
                $delay !== null ? round($delay).' days' : '—',
                $delay !== null && $delay > 0
                    ? 'Completed projects ran '.round($delay).' days past their original date on average.'
                    : 'Completed projects finished without running past their original date.',
                [],
                'No completed project with both an original and an actual completion date.',
            ),
            'extension_history' => $this->input(
                $regs >= 1,
                [(float) $stats->projects_ever_extended, (float) $regs],
                "{$stats->projects_ever_extended} of {$regs}",
                "{$stats->projects_ever_extended} of {$regs} ".$this->plural($regs, 'registration').' '
                    .$this->verb((int) $stats->projects_ever_extended, 'has', 'have').' taken an extension.',
                [],
                'No RERA registration on record yet.',
            ),
            'current_delivery_health' => $this->input(
                $ongoing >= 1,
                [(float) $stats->currently_delayed, (float) $ongoing],
                "{$stats->currently_delayed} of {$ongoing}",
                "{$stats->currently_delayed} of {$ongoing} ongoing ".$this->plural($ongoing, 'project').' '
                    .$this->verb((int) $stats->currently_delayed, 'is', 'are').' already past the original completion date.',
                [],
                'No ongoing project to track.',
            ),
            'qpr_compliance' => $this->input(
                $qpr[1] >= 1,
                [(float) $qpr[0], (float) $qpr[1]],
                "{$qpr[0]} of {$qpr[1]}",
                "{$qpr[0]} of {$qpr[1]} quarterly progress reports required by GujRERA have been filed.",
                ['registrations' => $registrations->pluck('id')->all()],
                'GujRERA lists no quarterly reports as due yet.',
            ),
            'annual_compliance' => $this->input(
                $annual[1] >= 1,
                [(float) $annual[0], (float) $annual[1]],
                "{$annual[0]} of {$annual[1]}",
                "{$annual[0]} of {$annual[1]} annual filings required by GujRERA have been made.",
                ['registrations' => $registrations->pluck('id')->all()],
                'GujRERA lists no annual filings as due yet.',
            ),
            'registration_standing' => $this->input(
                $regs >= 1,
                [(float) $stats->lapsed_or_revoked, (float) $regs],
                "{$stats->lapsed_or_revoked} of {$regs}",
                $stats->lapsed_or_revoked > 0
                    ? "{$stats->lapsed_or_revoked} of {$regs} ".$this->plural($regs, 'registration').' '
                        .$this->verb((int) $stats->lapsed_or_revoked, 'has', 'have').' lapsed or been revoked.'
                    : ($regs === 1 ? 'The single registration is in good standing.' : "All {$regs} registrations are in good standing."),
                [],
                'No RERA registration on record yet.',
            ),
            'identity_disclosure' => $this->input(
                true,
                [(float) $identity['passed'], (float) $identity['total']],
                "{$identity['passed']} of {$identity['total']}",
                "{$identity['passed']} of {$identity['total']} identity details are on record: ".implode(', ', $identity['labels']).'.',
                ['missing' => $identity['missing']],
            ),
            'verification_checks' => $this->input(
                true,
                [(float) $checksPassed, (float) self::CHECK_TYPES],
                "{$checksPassed} of ".self::CHECK_TYPES,
                "{$checksPassed} of ".self::CHECK_TYPES.' verification checks have been completed by our team.',
                [],
            ),
            'project_information' => $this->input(
                $projects->isNotEmpty(),
                [(float) $information['passed'], (float) $information['total']],
                "{$information['passed']} of {$information['total']}",
                "Their published projects give {$information['passed']} of {$information['total']} details we ask for"
                    .' (price, sizes, images, location, amenities, payment plan).',
                [],
                'No published project to describe yet.',
            ),
            'public_documents' => $this->input(
                true,
                (float) $documents,
                (string) $documents,
                $documents > 0
                    ? $documents.' '.$this->plural($documents, 'document').' '.$this->verb($documents, 'has', 'have')
                        .' been published for buyers to read.'
                    : 'No documents have been published for buyers yet.',
                [],
            ),
        ];
    }

    /** @return array{passed: int, total: int, labels: list<string>, missing: list<string>} */
    private function identityChecklist(Developer $developer, $entityIds): array
    {
        $entities = DeveloperEntity::whereIn('id', $entityIds)->get();

        $checks = [
            'a legal company' => $entities->isNotEmpty(),
            'a company number (CIN/LLPIN)' => $entities->contains(fn (DeveloperEntity $e) => filled($e->cin) || filled($e->llpin)),
            'a website' => filled($developer->website) || $entities->contains(fn (DeveloperEntity $e) => filled($e->website)),
            'a named director with a DIN' => PersonRole::whereIn('developer_entity_id', $entityIds)
                ->whereHas('person', fn ($q) => $q->whereNotNull('din'))->exists(),
            'contact details' => DeveloperContact::where('developer_id', $developer->id)->exists(),
        ];

        return [
            'passed' => count(array_filter($checks)),
            'total' => count($checks),
            'labels' => array_keys(array_filter($checks)),
            'missing' => array_keys(array_filter($checks, fn ($ok) => ! $ok)),
        ];
    }

    /** Six things a buyer should find on a project page, counted across every published project. */
    private function projectInformation($projects): array
    {
        if ($projects->isEmpty()) {
            return ['passed' => 0, 'total' => 0];
        }

        $ids = $projects->pluck('id');
        $withCarpet = ProjectConfiguration::whereIn('project_id', $ids)->whereNotNull('carpet_sqft_min')->distinct()->pluck('project_id');
        $images = Media::whereIn('mediable_id', $ids)->where('mediable_type', 'project')
            ->whereIn('collection', ['gallery', 'exterior', 'interior', 'amenity', 'cover'])
            ->select('mediable_id', DB::raw('count(*) as n'))->groupBy('mediable_id')->pluck('n', 'mediable_id');
        $amenities = DB::table('project_amenities')->whereIn('project_id', $ids)->distinct()->pluck('project_id');
        $plans = ProjectPaymentPlan::whereIn('project_id', $ids)->distinct()->pluck('project_id');

        $passed = 0;

        foreach ($projects as $project) {
            $checks = [
                ! $project->price_on_request && $project->price_min !== null,
                $withCarpet->contains($project->id),
                (int) ($images[$project->id] ?? 0) >= 3,
                $project->latitude !== null && $project->longitude !== null,
                $amenities->contains($project->id),
                $plans->contains($project->id),
            ];
            $passed += count(array_filter($checks));
        }

        return ['passed' => $passed, 'total' => $projects->count() * 6];
    }

    /** @return array{applicable: bool, value: mixed, raw: string, explanation: string, evidence: array<string, mixed>} */
    private function input(bool $applicable, mixed $value, string $raw, string $explanation, array $evidence, ?string $whenNotApplicable = null): array
    {
        return [
            'applicable' => $applicable,
            'value' => $value,
            'raw' => $applicable ? $raw : '—',
            'explanation' => $applicable ? $explanation : (string) $whenNotApplicable,
            'evidence' => $evidence,
        ];
    }

    private function plural(int $n, string $word): string
    {
        return $n === 1 ? $word : $word.'s';
    }

    private function verb(int $n, string $singular, string $plural): string
    {
        return $n === 1 ? $singular : $plural;
    }
}
