<?php

namespace App\Http\Presenters;

use App\Models\Score;
use App\Models\ScoreComponent;
use App\Models\ScoreMethodology;

/** The published PUNJIRAM Score of a subject, shaped for the public profile (SCORE.md §9). */
class ScorePresenter
{
    /** @return array<string, mixed>|null */
    public static function forSubject(string $morphType, int $id): ?array
    {
        $score = Score::query()
            ->where('subject_type', $morphType)
            ->where('subject_id', $id)
            ->where('is_current', true)
            ->where('is_published', true)
            ->with(['methodology', 'components.criterion'])
            ->first();

        if (! $score) {
            return null;
        }

        /** @var ScoreMethodology $methodology */
        $methodology = $score->methodology;
        $components = $score->components->sortBy(fn (ScoreComponent $c) => $c->criterion->sort_order);

        $blocks = $components->filter(fn (ScoreComponent $c) => $c->criterion->kind === 'base')
            ->groupBy(fn (ScoreComponent $c) => $c->criterion->config['block'] ?? 'Other')
            ->map(fn ($group, $label) => [
                'label' => $label,
                'earned' => round((float) $group->sum('points'), 1),
                'max' => round((float) $group->sum(fn (ScoreComponent $c) => (float) $c->criterion->max_points), 1),
                'items' => $group->map(fn (ScoreComponent $c) => [
                    'name' => $c->criterion->name,
                    'description' => $c->criterion->description,
                    'raw' => $c->raw_value,
                    'points' => round((float) $c->points, 1),
                    'max' => round((float) $c->criterion->max_points, 1),
                    'applicable' => (bool) ($c->evidence['applicable'] ?? true),
                    'explanation' => $c->explanation,
                ])->values(),
            ])->values();

        $penalties = $components->filter(fn (ScoreComponent $c) => $c->criterion->kind === 'penalty')
            ->map(fn (ScoreComponent $c) => [
                'name' => $c->criterion->name,
                'description' => $c->criterion->description,
                'points' => round((float) $c->points, 1),
                'cap' => round((float) $c->criterion->max_points, 1),
                'items' => collect($c->evidence['items'] ?? [])->map(fn (array $item) => [
                    'label' => $item['label'],
                    'date' => $item['date'],
                    'points' => -1 * round((float) $item['points'], 1),
                ])->values(),
            ])->values();

        return [
            'total' => round((float) $score->total_score),
            'exact' => round((float) $score->total_score, 1),
            'coverage' => round((float) $score->data_coverage_pct),
            'computedAt' => $score->computed_at?->toIso8601String(),
            'methodology' => [
                'name' => $methodology->name,
                'version' => $methodology->version,
                'description' => $methodology->description,
            ],
            'blocks' => $blocks,
            'deductions' => [
                'total' => round((float) $penalties->sum('points'), 1),
                'max' => round((float) ($methodology->config['deduction']['max_points'] ?? 25), 1),
                'groups' => $penalties,
            ],
        ];
    }
}
