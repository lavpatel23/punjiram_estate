<?php

namespace App\Domain\Score;

use App\Models\Developer;
use App\Models\DeveloperStat;
use App\Models\Score;
use App\Models\ScoreComponent;
use App\Models\ScoreCriterion;
use App\Models\ScoreMethodology;
use Illuminate\Support\Facades\DB;

/**
 * Computes a PUNJIRAM Score from the active methodology (SCORE.md §2): a weighted base out of 100
 * over the criteria the subject has data for, minus a capped deduction for adverse public records.
 * Nothing about the criteria is hardcoded here — the methodology rows decide.
 */
class ScoreCalculator
{
    public function __construct(private DeveloperInputs $inputs, private RecordDeduction $deduction) {}

    public static function activeMethodology(string $subject = 'developer'): ?ScoreMethodology
    {
        return ScoreMethodology::where('subject', $subject)->where('is_active', true)->latest('id')->first();
    }

    /** Computes, stores and returns the developer's current score, or null when no methodology is active. */
    public function forDeveloper(Developer $developer, ?ScoreMethodology $methodology = null): ?Score
    {
        $methodology ??= self::activeMethodology('developer');

        if (! $methodology) {
            return null;
        }

        $criteria = $methodology->scoreCriteria()->orderBy('sort_order')->get();
        $config = $methodology->config ?? [];
        $inputs = $this->inputs->for($developer);

        [$earned, $available, $all, $components] = $this->base($criteria, $inputs);

        $families = $criteria->where('kind', 'penalty')
            ->mapWithKeys(fn (ScoreCriterion $c) => [$c->code => [
                'cap' => (float) ($c->config['cap'] ?? abs((float) $c->max_points)),
                'severity' => $c->config['severity'] ?? [],
            ]])->all();

        $deduction = $this->deduction->forDeveloper($developer, $config['deduction'] ?? [], $families);

        $base = $available > 0 ? 100 * $earned / $available : 0.0;
        $coverage = $all > 0 ? 100 * $available / $all : 0.0;
        $total = max(0.0, round($base - $deduction['total'], 2));

        return DB::transaction(function () use ($developer, $methodology, $criteria, $components, $deduction, $total, $coverage, $config, $base) {
            Score::where('subject_type', $developer->getMorphClass())
                ->where('subject_id', $developer->id)
                ->where('methodology_id', $methodology->id)
                ->where('is_current', true)
                ->update(['is_current' => null]);

            $score = Score::create([
                'subject_type' => $developer->getMorphClass(),
                'subject_id' => $developer->id,
                'methodology_id' => $methodology->id,
                'total_score' => $total,
                'data_coverage_pct' => round($coverage, 2),
                'computed_at' => now(),
                'is_current' => true,
                'is_published' => $this->passesGates($developer, $coverage, $config['gates'] ?? []),
            ]);

            foreach ($components as $component) {
                ScoreComponent::create([...$component, 'score_id' => $score->id]);
            }

            foreach ($criteria->where('kind', 'penalty') as $criterion) {
                $family = $deduction['families'][$criterion->code] ?? ['points' => 0.0, 'items' => []];

                ScoreComponent::create([
                    'score_id' => $score->id,
                    'criterion_id' => $criterion->id,
                    'raw_value' => count($family['items']).' '.(count($family['items']) === 1 ? 'record' : 'records'),
                    'points' => -1 * round((float) $family['points'], 2),
                    'explanation' => $this->deductionExplanation($criterion, $family),
                    'evidence' => ['items' => $family['items'], 'exposure' => $deduction['exposure'], 'base_before_deduction' => round($base, 2)],
                ]);
            }

            return $score;
        });
    }

    /**
     * @return array{0: float, 1: float, 2: float, 3: list<array<string, mixed>>}
     */
    private function base($criteria, array $inputs): array
    {
        $earned = $available = $all = 0.0;
        $components = [];

        foreach ($criteria->where('kind', 'base') as $criterion) {
            $input = $inputs[$criterion->code] ?? null;
            $max = (float) $criterion->max_points;
            $all += $max;

            if ($input === null || ! $input['applicable']) {
                $components[] = [
                    'criterion_id' => $criterion->id,
                    'raw_value' => '—',
                    'points' => 0,
                    'explanation' => $input['explanation'] ?? 'Not enough data for this check.',
                    'evidence' => ['applicable' => false, 'max_points' => $max],
                ];

                continue;
            }

            $n = Normalizer::apply($criterion->config['shape'] ?? 'ratio', $criterion->config ?? [], $input['value']);
            $points = round($n * $max, 2);

            $earned += $points;
            $available += $max;

            $components[] = [
                'criterion_id' => $criterion->id,
                'raw_value' => $input['raw'],
                'points' => $points,
                'explanation' => $input['explanation'],
                'evidence' => [...$input['evidence'], 'applicable' => true, 'max_points' => $max],
            ];
        }

        return [$earned, $available, $all, $components];
    }

    /** @param array{cap: float} $gates */
    private function passesGates(Developer $developer, float $coverage, array $gates): bool
    {
        $stats = DeveloperStat::find($developer->id);

        return $coverage >= (float) ($gates['min_coverage_pct'] ?? 60)
            && (int) ($stats->rera_registrations ?? 0) >= (int) ($gates['min_registrations'] ?? 2)
            && ((int) ($stats->completed ?? 0) >= 1 || (int) ($stats->ongoing ?? 0) >= 1);
    }

    private function deductionExplanation(ScoreCriterion $criterion, array $family): string
    {
        $count = count($family['items']);

        if ($count === 0) {
            return 'No published records in this group.';
        }

        return $count.' published '.($count === 1 ? 'record' : 'records').' reduced the score by '
            .number_format((float) $family['points'], 1).' points.';
    }
}
