<?php

namespace App\Domain\Score;

use App\Enums\LegalCaseOutcome;
use App\Enums\PublishState;
use App\Enums\RecordImpact;
use App\Models\Developer;
use App\Models\DeveloperEntity;
use App\Models\LegalCaseParty;
use App\Models\PersonRole;
use App\Models\Project;
use App\Models\PublicRecord;
use App\Models\PublicRecordLink;
use App\Models\ReraComplaint;
use App\Models\ReraOrder;
use App\Models\ReraRegistration;
use Carbon\CarbonImmutable;

/**
 * Court cases, RERA complaints and orders, and adverse public records, turned into a capped
 * deduction (SCORE.md §5). Only published records count, a case that is still running counts for a
 * fraction of a decided one, every item fades with age, and the total can never exceed the cap.
 */
class RecordDeduction
{
    /** @var list<array{family: string, kind: string, label: string, date: string|null, base: float, relevance: float, recency: float, points: float, type: string, id: int}> */
    private array $items = [];

    /**
     * @param  array<string, mixed>  $config  the methodology's `deduction` block
     * @param  array<string, array{cap: float, severity: array<string, float>}>  $families  penalty criteria by code
     * @return array{total: float, raw: float, exposure: float, families: array<string, array{points: float, raw: float, items: list<array<string, mixed>>}>}
     */
    public function forDeveloper(Developer $developer, array $config, array $families): array
    {
        $this->items = [];

        $entityIds = DeveloperEntity::where('developer_id', $developer->id)->pluck('id')->all();
        $projects = Project::where('developer_id', $developer->id)->where('publish_state', PublishState::Published)->pluck('id')->all();
        $registrations = ReraRegistration::whereIn('project_id', $projects)->pluck('id')->all();
        $halfLife = (float) ($config['recency_half_life_years'] ?? 3);
        $mentioned = (float) ($config['mentioned_multiplier'] ?? 0.5);

        $this->collectCourtCases($developer, $entityIds, $projects, $families['court_record_impact']['severity'] ?? [], $halfLife, $mentioned);
        $this->collectReraActions($entityIds, $projects, $registrations, $families['rera_action_impact']['severity'] ?? [], $halfLife);
        $this->collectPublicRecords($developer, $entityIds, $projects, $families['adverse_news_impact']['severity'] ?? [], $halfLife, $mentioned);

        return $this->summarise(count($projects), $config, $families);
    }

    /**
     * @param  array<string, array{cap: float, severity: array<string, float>}>  $families
     * @return array{total: float, raw: float, exposure: float, families: array<string, array<string, mixed>>}
     */
    private function summarise(int $projectCount, array $config, array $families): array
    {
        $max = (float) ($config['max_points'] ?? 25);
        $half = (float) ($config['half'] ?? 5);
        $exposure = ($config['exposure'] ?? 'sqrt') === 'sqrt' ? sqrt(max(1, $projectCount)) : max(1, $projectCount);

        $sum = array_sum(array_column($this->items, 'points'));
        $raw = $sum / $exposure;
        $total = $max * (1 - 0.5 ** ($raw / max(0.000001, $half)));

        $result = [];

        foreach ($families as $code => $family) {
            $items = array_values(array_filter($this->items, fn ($i) => $i['family'] === $code));
            $familySum = array_sum(array_column($items, 'points'));
            // Split the deduction in proportion to what each family contributed, then apply its own cap.
            $points = $sum > 0 ? min((float) $family['cap'], $total * ($familySum / $sum)) : 0.0;

            $result[$code] = [
                'points' => round($points, 2),
                'raw' => round($familySum / $exposure, 3),
                'items' => $items,
            ];
        }

        return [
            'total' => round(array_sum(array_column($result, 'points')), 2),
            'raw' => round($raw, 3),
            'exposure' => round($exposure, 3),
            'families' => $result,
        ];
    }

    /** @param array<string, float> $severity */
    private function collectCourtCases(Developer $developer, array $entityIds, array $projects, array $severity, float $halfLife, float $mentioned): void
    {
        $parties = LegalCaseParty::query()
            ->where(fn ($w) => $w->where('developer_id', $developer->id)
                ->orWhereIn('developer_entity_id', $entityIds)
                ->orWhereIn('project_id', $projects)
                ->orWhereNotNull('person_id'))
            ->whereHas('legalCase', fn ($q) => $q->where('is_published', true))
            ->with('legalCase.court')
            ->get()
            ->filter(fn (LegalCaseParty $p) => $p->developer_id === $developer->id
                || in_array($p->developer_entity_id, $entityIds, true)
                || in_array($p->project_id, $projects, true)
                || ($p->person_id !== null && $this->personBelongsTo($p, $entityIds)))
            ->unique('legal_case_id');

        foreach ($parties as $party) {
            $case = $party->legalCase;
            $insolvency = in_array($case->court?->court_type, ['nclt', 'nclat'], true);

            $kind = match (true) {
                $case->outcome === LegalCaseOutcome::AgainstDeveloper && $insolvency => 'insolvency_against',
                $case->outcome === LegalCaseOutcome::AgainstDeveloper => 'decided_against',
                $case->outcome === LegalCaseOutcome::Pending && $case->status === 'pending' => 'pending',
                default => 'other',
            };

            $date = $case->disposed_on ?? $case->filed_on;

            $this->add(
                'court_record_impact',
                $kind,
                (float) ($severity[$kind] ?? 0),
                // A case naming only a person connected to the brand counts for half.
                $party->person_id !== null && $party->developer_id === null ? $mentioned : 1.0,
                $date,
                $halfLife,
                trim(($case->court?->name ? $case->court->name.' · ' : '').$case->case_number),
                'legal_case',
                $case->id,
            );
        }
    }

    /** @param array<string, float> $severity */
    private function collectReraActions(array $entityIds, array $projects, array $registrations, array $severity, float $halfLife): void
    {
        $orders = ReraOrder::where('is_published', true)
            ->where(fn ($q) => $q->whereIn('developer_entity_id', $entityIds)->orWhereIn('rera_registration_id', $registrations))
            ->get();

        foreach ($orders as $order) {
            $kind = in_array($order->order_type, ['penalty', 'revocation'], true) || $order->penalty_amount > 0
                ? 'order_penalty'
                : 'order_direction';

            $this->add('rera_action_impact', $kind, (float) ($severity[$kind] ?? 0), 1.0, $order->order_date, $halfLife,
                'RERA order '.($order->order_no ?: $order->order_date?->toDateString()), 'rera_order', $order->id);
        }

        $complaints = ReraComplaint::where('is_published', true)
            ->where(fn ($q) => $q->whereIn('developer_entity_id', $entityIds)->orWhereIn('project_id', $projects))
            ->get();

        foreach ($complaints as $complaint) {
            $closed = in_array($complaint->status, ['disposed', 'withdrawn', 'settled'], true);
            $kind = $closed ? 'complaint_disposed' : 'complaint_pending';

            $this->add('rera_action_impact', $kind, (float) ($severity[$kind] ?? 0), 1.0,
                $complaint->disposed_on ?? $complaint->filed_on, $halfLife,
                'RERA complaint '.$complaint->complaint_no, 'rera_complaint', $complaint->id);
        }
    }

    /** @param array<string, float> $severity */
    private function collectPublicRecords(Developer $developer, array $entityIds, array $projects, array $severity, float $halfLife, float $mentioned): void
    {
        $links = PublicRecordLink::query()
            ->where(fn ($q) => $q->where(fn ($w) => $w->where('linkable_type', 'developer')->where('linkable_id', $developer->id))
                ->orWhere(fn ($w) => $w->where('linkable_type', 'developer_entity')->whereIn('linkable_id', $entityIds))
                ->orWhere(fn ($w) => $w->where('linkable_type', 'project')->whereIn('linkable_id', $projects)))
            ->whereHas('publicRecord', fn ($q) => $q->where('is_published', true)->where('impact', RecordImpact::Adverse))
            ->with('publicRecord')
            ->get()
            ->unique('public_record_id');

        foreach ($links as $link) {
            /** @var PublicRecord $record */
            $record = $link->publicRecord;
            $kind = in_array($record->record_type, ['regulatory_action', 'government_notification', 'auction_notice', 'rera_notice'], true)
                ? 'regulatory'
                : 'news';

            $this->add('adverse_news_impact', $kind, (float) ($severity[$kind] ?? 0),
                $link->relevance === 'mentioned' ? $mentioned : 1.0,
                $record->published_on, $halfLife, $record->title, 'public_record', $record->id);
        }
    }

    private function add(string $family, string $kind, float $base, float $relevance, $date, float $halfLife, string $label, string $type, int $id): void
    {
        if ($base <= 0) {
            return;
        }

        $recency = $this->recency($date, $halfLife);
        $points = round($base * $relevance * $recency, 3);

        if ($points <= 0) {
            return;
        }

        $this->items[] = [
            'family' => $family,
            'kind' => $kind,
            'label' => $label,
            'date' => $date?->toDateString(),
            'base' => $base,
            'relevance' => $relevance,
            'recency' => round($recency, 3),
            'points' => $points,
            'type' => $type,
            'id' => $id,
        ];
    }

    /** Undated records are treated as current — we cannot claim they are old. */
    private function recency($date, float $halfLife): float
    {
        if ($date === null) {
            return 1.0;
        }

        $years = max(0.0, CarbonImmutable::parse($date)->diffInDays(CarbonImmutable::today()) / 365.25);

        return Normalizer::decay($years, $halfLife);
    }

    /** A person-party only counts when that person holds a role in one of the brand's entities. */
    private function personBelongsTo(LegalCaseParty $party, array $entityIds): bool
    {
        return PersonRole::where('person_id', $party->person_id)
            ->whereIn('developer_entity_id', $entityIds)->exists();
    }
}
