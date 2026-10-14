<?php

namespace App\Console\Commands;

use App\Domain\Rera\ImportResult;
use App\Domain\Rera\ReraImportRunner;
use App\Jobs\ImportReraFiles;
use Illuminate\Console\Command;
use Throwable;

class ReraImportCommand extends Command
{
    protected $signature = 'rera:import
        {paths* : JSON files or folders of JSON files from the RERA scraper}
        {--source= : data_sources.code (defaults to config punjiram.rera.default_source)}
        {--queue : run in the background on the queue}';

    protected $description = 'Import scraped RERA project JSON into the review pipeline (nothing is published)';

    public function handle(ReraImportRunner $runner): int
    {
        $source = $this->option('source') ?: config('punjiram.rera.default_source');
        $files = self::collectFiles($this->argument('paths'));

        if ($files === []) {
            $this->error('No .json files found.');

            return self::FAILURE;
        }

        $runType = count($files) === 1 ? 'single' : 'manual';
        $scope = ['paths' => $this->argument('paths')];

        if ($this->option('queue')) {
            ImportReraFiles::dispatch($source, $files, $runType, null, $scope);
            $this->info(count($files).' file(s) queued for import.');

            return self::SUCCESS;
        }

        $run = $runner->run($source, $files, $runType, null, $scope, function (string $file, ?ImportResult $result, ?Throwable $error) {
            $error
                ? $this->line('  <fg=red>failed</>    '.basename($file).' — '.$error->getMessage())
                : $this->line(sprintf('  <fg=green>%-9s</> %s  (%s)', $result->outcome->value, basename($file), $result->registration->registration_number));
        });

        $this->newLine();
        $this->info("Run #{$run->id} {$run->status}: {$run->items_new} new, {$run->items_changed} changed, {$run->items_failed} failed of {$run->items_found}.");

        return $run->status === 'failed' ? self::FAILURE : self::SUCCESS;
    }

    /** @param list<string> $paths @return list<string> */
    public static function collectFiles(array $paths): array
    {
        $files = [];

        foreach ($paths as $path) {
            if (is_dir($path)) {
                $files = [...$files, ...glob(rtrim($path, '/').'/*.json') ?: []];
            } elseif (is_file($path)) {
                $files[] = $path;
            }
        }

        $files = array_values(array_unique(array_map('realpath', $files)));
        sort($files);

        return $files;
    }
}
