<?php

namespace App\Console\Commands;

use App\Domain\Score\ScoreCalculator;
use App\Enums\PublishState;
use App\Models\Developer;
use Illuminate\Console\Command;

/** Recomputes PUNJIRAM Scores. Run after a RERA import, a publish, or nightly. */
class ComputeScores extends Command
{
    protected $signature = 'score:compute
        {--id=* : Only these developer ids}
        {--all : Include developers that are not published}';

    protected $description = 'Compute the PUNJIRAM Developer Score from the active methodology';

    public function handle(ScoreCalculator $calculator): int
    {
        if (! ScoreCalculator::activeMethodology('developer')) {
            $this->error('No active developer methodology. Run: php artisan db:seed --class=ScoreMethodologySeeder');

            return self::FAILURE;
        }

        $developers = Developer::query()
            ->when($this->option('id'), fn ($q, $ids) => $q->whereIn('id', $ids))
            ->when(! $this->option('all'), fn ($q) => $q->where('publish_state', PublishState::Published))
            ->orderBy('id')
            ->get();

        if ($developers->isEmpty()) {
            $this->info('Nothing to score.');

            return self::SUCCESS;
        }

        $published = 0;

        foreach ($developers as $developer) {
            $score = $calculator->forDeveloper($developer);

            if (! $score) {
                continue;
            }

            $published += $score->is_published ? 1 : 0;
            $this->line(sprintf(
                '%-40s %6s  coverage %5s%%  %s',
                mb_strimwidth($developer->brand_name, 0, 40, '…'),
                number_format((float) $score->total_score, 1),
                number_format((float) $score->data_coverage_pct, 0),
                $score->is_published ? 'published' : 'held back (not enough data)',
            ));
        }

        $this->info("Scored {$developers->count()}; {$published} published.");

        return self::SUCCESS;
    }
}
