<?php

namespace App\Domain\Score;

/**
 * The four shapes a criterion can use (SCORE.md §2). Each returns 0…1 and takes its parameters
 * from the criterion's `config`, so the methodology stays data rather than code.
 */
class Normalizer
{
    /**
     * @param  array<string, mixed>  $config
     * @param  array{0: float, 1: float}|float  $value  [hits, trials] for the ratio shapes, a number otherwise
     */
    public static function apply(string $shape, array|float $config, array|float $value): float
    {
        $config = is_array($config) ? $config : [];

        return match ($shape) {
            'ratio' => self::share((float) $value[0], (float) $value[1], (float) ($config['k'] ?? 2), (float) ($config['prior'] ?? 0.5)),
            'inverse_ratio' => 1 - self::share((float) $value[0], (float) $value[1], (float) ($config['k'] ?? 2), (float) ($config['prior'] ?? 0.5)),
            'checklist' => self::share((float) $value[0], (float) $value[1], 0, 0.5),
            'decay' => self::decay((float) $value, (float) ($config['half_life'] ?? 1)),
            'linear' => self::clamp((float) $value / max(0.000001, (float) ($config['cap'] ?? 1))),
            'rate_inverse' => 1 - self::clamp((float) $value / max(0.000001, (float) ($config['ceiling'] ?? 1))),
            default => 0.0,
        };
    }

    /**
     * Smoothed share: one delivery on time is 0.67, not 1.00 (SCORE.md §2).
     * k = 0 gives the plain share, which is what a checklist wants.
     */
    public static function share(float $hits, float $trials, float $k = 2, float $prior = 0.5): float
    {
        if ($trials + $k <= 0) {
            return 0.0;
        }

        return self::clamp(($hits + $k * $prior) / ($trials + $k));
    }

    /** Halves every `halfLife` units of x. */
    public static function decay(float $x, float $halfLife): float
    {
        if ($halfLife <= 0) {
            return 0.0;
        }

        return self::clamp(0.5 ** (max(0.0, $x) / $halfLife));
    }

    public static function clamp(float $n, float $min = 0.0, float $max = 1.0): float
    {
        return max($min, min($max, $n));
    }
}
