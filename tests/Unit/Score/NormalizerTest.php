<?php

namespace Tests\Unit\Score;

use App\Domain\Score\Normalizer;
use PHPUnit\Framework\TestCase;

/** The four shapes a score criterion can use (SCORE.md §2). */
class NormalizerTest extends TestCase
{
    public function test_a_single_success_is_not_a_perfect_record(): void
    {
        // 1 of 1 on time → (1 + 1) / (1 + 2), not 1.0.
        $this->assertSame(0.667, round(Normalizer::share(1, 1), 3));
        $this->assertSame(0.976, round(Normalizer::share(40, 40), 3));
        $this->assertSame(0.024, round(Normalizer::share(0, 40), 3)); // smoothing never reaches a flat zero either
        $this->assertSame(0.5, round(Normalizer::share(0, 0), 3)); // no trials: the neutral prior
    }

    public function test_a_plain_share_is_used_for_checklists(): void
    {
        $this->assertSame(0.6, round(Normalizer::apply('checklist', [], [3, 5]), 3));
        $this->assertSame(1.0, round(Normalizer::apply('checklist', [], [5, 5]), 3));
    }

    public function test_decay_halves_every_half_life(): void
    {
        $this->assertSame(1.0, round(Normalizer::decay(0, 180), 3));
        $this->assertSame(0.5, round(Normalizer::decay(180, 180), 3));
        $this->assertSame(0.25, round(Normalizer::decay(360, 180), 3));
    }

    public function test_inverse_ratio_rewards_the_absence_of_a_thing(): void
    {
        // 1 extension out of 21 registrations.
        $this->assertSame(0.913, round(Normalizer::apply('inverse_ratio', ['k' => 2, 'prior' => 0.5], [1, 21]), 3));
        $this->assertSame(0.5, round(Normalizer::apply('inverse_ratio', ['k' => 2, 'prior' => 0.5], [0, 0]), 3));
    }

    public function test_linear_caps_at_its_ceiling(): void
    {
        $this->assertSame(0.4, round(Normalizer::apply('linear', ['cap' => 5], 2.0), 3));
        $this->assertSame(1.0, round(Normalizer::apply('linear', ['cap' => 5], 9.0), 3));
    }

    public function test_everything_stays_between_zero_and_one(): void
    {
        $this->assertSame(1.0, Normalizer::clamp(4.2));
        $this->assertSame(0.0, Normalizer::clamp(-0.5));
    }
}
