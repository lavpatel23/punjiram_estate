<?php

namespace App\Domain\Rera;

use App\Domain\Rera\Contracts\ReraAdapter;
use App\Models\DataSource;
use App\Models\ScrapeRun;
use Illuminate\Support\Facades\Log;
use InvalidArgumentException;
use Throwable;

/**
 * Imports a batch of scraped projects as one tracked run (scrape_runs).
 * One bad item never stops the batch: it is counted as failed and logged on the run.
 */
class ReraImportRunner
{
    public function __construct(private ReraImporter $importer) {}

    public function adapter(string $sourceCode): ReraAdapter
    {
        $class = DataSource::where('code', $sourceCode)->value('adapter_class');

        if (! $class || ! class_exists($class)) {
            throw new InvalidArgumentException("No RERA adapter configured for data source [{$sourceCode}].");
        }

        return app($class);
    }

    /**
     * @param  list<string>  $files  absolute paths to JSON files
     * @param  array<string, mixed>  $scope  what was requested, stored on the run
     */
    public function run(string $sourceCode, array $files, string $runType = 'manual', ?int $userId = null, array $scope = [], ?callable $onFile = null): ScrapeRun
    {
        $items = (function () use ($files) {
            foreach ($files as $file) {
                yield $file => function () use ($file) {
                    $payload = json_decode((string) file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);

                    return is_array($payload) ? $payload : throw new InvalidArgumentException('JSON root is not an object.');
                };
            }
        })();

        return $this->runItems($sourceCode, $items, count($files), $runType, $userId, $scope, $onFile);
    }

    /**
     * Imports payloads from any source (JSON files, the gujrera_projects staging table) as one run.
     *
     * @param  iterable<string, callable(): array<string, mixed>>  $items  label => payload loader
     * @param  array<string, mixed>  $scope  what was requested, stored on the run
     * @param  (callable(string, ?ImportResult, ?Throwable): void)|null  $onItem
     */
    public function runItems(string $sourceCode, iterable $items, int $count, string $runType = 'manual', ?int $userId = null, array $scope = [], ?callable $onItem = null): ScrapeRun
    {
        $adapter = $this->adapter($sourceCode);

        $run = ScrapeRun::create([
            'data_source_id' => DataSource::where('code', $sourceCode)->value('id'),
            'run_type' => $runType,
            'scope' => $scope ?: null,
            'status' => 'running',
            'triggered_by' => $userId,
            'started_at' => now(),
            'items_found' => $count,
        ]);

        $errors = [];
        $counts = ['created' => 0, 'changed' => 0, 'failed' => 0];

        foreach ($items as $label => $load) {
            try {
                $result = $this->importer->import($adapter, $load(), $run);

                match ($result->outcome) {
                    ImportOutcome::Created => $counts['created']++,
                    ImportOutcome::Changed => $counts['changed']++,
                    ImportOutcome::Unchanged, ImportOutcome::Reparsed => null,
                };

                $onItem && $onItem((string) $label, $result, null);
            } catch (Throwable $e) {
                $counts['failed']++;
                $errors[] = basename((string) $label).': '.$e->getMessage();
                Log::warning('RERA import failed', ['item' => $label, 'error' => $e->getMessage()]);

                $onItem && $onItem((string) $label, null, $e);
            }
        }

        $run->forceFill([
            'status' => match (true) {
                $counts['failed'] === 0 => 'succeeded',
                $counts['failed'] < $count => 'partial',
                default => 'failed',
            },
            'finished_at' => now(),
            'items_new' => $counts['created'],
            'items_changed' => $counts['changed'],
            'items_failed' => $counts['failed'],
            'error_log' => $errors ? implode("\n", $errors) : null,
        ])->save();

        return $run;
    }
}
