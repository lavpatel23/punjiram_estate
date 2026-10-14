<?php

namespace App\Console\Commands;

use App\Domain\Developers\BrandSuggester;
use App\Domain\Rera\ImportResult;
use App\Domain\Rera\ReraImportRunner;
use App\Models\GujreraProject;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Imports rows the scraper loaded into `gujrera_projects`:
 *
 *   psql -d punjiram -f gujrera_dump.sql      (scraper output: INSERT … ON CONFLICT (project_id))
 *   php artisan rera:import-staging
 *
 * Only new rows and rows whose scrapped_data changed since the last import are processed, so the
 * command is safe to re-run after every scrape. Nothing is published: projects land in the review queue.
 */
class ReraImportStagingCommand extends Command
{
    protected $signature = 'rera:import-staging
        {--district=* : only these districts (as in gujrera_projects.district, e.g. Ahmedabad)}
        {--project=* : only these GujRERA project ids}
        {--limit= : stop after this many rows}
        {--all : re-import rows even when unchanged since the last import}
        {--dry-run : only count what would be imported}';

    public const SKIPPED_UNREGISTERED = 'Skipped: no RERA registration number (application never registered).';

    protected $description = 'Import scraped GujRERA rows from the gujrera_projects staging table into the review pipeline';

    public function handle(ReraImportRunner $runner, BrandSuggester $suggester): int
    {
        // Scraper dumps insert explicit ids; keep the sequence ahead of them so plain inserts never collide.
        DB::statement("SELECT setval(pg_get_serial_sequence('gujrera_projects', 'id'), GREATEST((SELECT COALESCE(MAX(id), 0) FROM gujrera_projects), 1))");

        // Applications that never got a registration number (rejected, withdrawn, test entries) are not RERA projects.
        $skipped = $this->option('dry-run') ? 0 : $this->pending(registered: false)->update([
            'imported_hash' => DB::raw('md5(scrapped_data::text)'),
            'imported_at' => now(),
            'import_error' => self::SKIPPED_UNREGISTERED,
        ]);

        if ($skipped > 0) {
            $this->line("{$skipped} row(s) skipped: no RERA registration number.");
        }

        $query = $this->pending();
        $count = (clone $query)->count();
        $limit = $this->option('limit') ? (int) $this->option('limit') : null;
        $count = $limit ? min($limit, $count) : $count;

        $this->info("{$count} row(s) to import.");

        if ($count === 0 || $this->option('dry-run')) {
            return self::SUCCESS;
        }

        DB::connection()->disableQueryLog();
        $bar = $this->output->createProgressBar($count);
        $failures = [];

        $items = (function () use ($query, $limit) {
            $n = 0;

            foreach ($query->select(['id', 'project_id', 'scrapped_data'])->lazyById(100) as $row) {
                if ($limit && $n++ >= $limit) {
                    return;
                }

                yield $row->id.':'.$row->project_id => fn () => $row->scrapped_data;
            }
        })();

        $scope = array_filter(['table' => 'gujrera_projects', 'district' => $this->option('district'), 'project' => $this->option('project'), 'all' => $this->option('all') ?: null]);

        $run = $runner->runItems(config('punjiram.rera.default_source'), $items, $count, 'manual', null, $scope,
            function (string $label, ?ImportResult $result, ?Throwable $error) use ($bar, &$failures) {
                [$id, $projectId] = explode(':', $label);

                GujreraProject::whereKey($id)->update([
                    'imported_hash' => $error ? null : DB::raw('md5(scrapped_data::text)'),
                    'imported_at' => now(),
                    'import_error' => $error ? mb_substr($error->getMessage(), 0, 2000) : null,
                ]);

                if ($error) {
                    $failures[] = "project {$projectId}: {$error->getMessage()}";
                }

                $bar->advance();
            });

        $bar->finish();
        $this->newLine(2);

        foreach (array_slice($failures, 0, 20) as $failure) {
            $this->line("  <fg=red>failed</> {$failure}");
        }

        if (count($failures) > 20) {
            $this->line('  … '.(count($failures) - 20).' more in scrape run #'.$run->id);
        }

        $this->info("Run #{$run->id} {$run->status}: {$run->items_new} new, {$run->items_changed} changed, {$run->items_failed} failed of {$run->items_found}.");

        $groups = $suggester->clusters()->count();

        if ($groups > 0) {
            $this->line("{$groups} group(s) of promoters look like the same builder — confirm them in Admin → Brand suggestions.");
        }

        return $run->status === 'failed' ? self::FAILURE : self::SUCCESS;
    }

    /** @return Builder<GujreraProject> rows to import (or, with $registered false, unregistered applications to skip) */
    private function pending(bool $registered = true): Builder
    {
        $hasNumber = "coalesce(scrapped_data->>'registrationNo', '') <> '' or coalesce(scrapped_data->'Project Summary'->>'gujreraRegNo', '') <> ''";

        return GujreraProject::query()
            ->whereRaw($registered ? "({$hasNumber})" : "not ({$hasNumber})")
            ->when($this->option('district'), fn ($q, $districts) => $q->whereIn(DB::raw('lower(district)'), array_map('mb_strtolower', $districts)))
            ->when($this->option('project'), fn ($q, $ids) => $q->whereIn('project_id', array_map('intval', $ids)))
            ->when(! $this->option('all'), fn ($q) => $q->where(fn ($w) => $w
                ->whereNull('imported_hash')
                ->orWhereRaw('imported_hash <> md5(scrapped_data::text)')));
    }
}
