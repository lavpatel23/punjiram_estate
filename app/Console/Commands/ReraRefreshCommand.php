<?php

namespace App\Console\Commands;

use App\Domain\Rera\ReraImportRunner;
use Illuminate\Console\Command;

/** Scheduled incremental import of the scraper's output folder. */
class ReraRefreshCommand extends Command
{
    protected $signature = 'rera:refresh {--source=}';

    protected $description = 'Re-import the configured RERA folder; unchanged projects are skipped, changes are logged for review';

    public function handle(ReraImportRunner $runner): int
    {
        $path = config('punjiram.rera.import_path');
        $files = ReraImportCommand::collectFiles([$path]);

        if ($files === []) {
            $this->warn("No JSON files in {$path} — nothing to refresh.");

            return self::SUCCESS;
        }

        $run = $runner->run($this->option('source') ?: config('punjiram.rera.default_source'), $files, 'incremental', scope: ['path' => $path]);

        $this->info("Run #{$run->id} {$run->status}: {$run->items_new} new, {$run->items_changed} changed, {$run->items_failed} failed of {$run->items_found}.");

        return $run->status === 'failed' ? self::FAILURE : self::SUCCESS;
    }
}
