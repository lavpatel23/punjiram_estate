<?php

namespace App\Console\Commands;

use App\Domain\Developers\BrandSignals;
use App\Domain\Rera\ReraImportRunner;
use App\Models\DeveloperEntitySignal;
use App\Models\ReraRegistration;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Recomputes developer_entity_signals from the stored (sanitized) snapshot of every RERA registration.
 * Run after changing BrandSignals rules, or once for data imported before signals existed.
 */
class RebuildBrandSignalsCommand extends Command
{
    protected $signature = 'developers:rebuild-signals';

    protected $description = 'Rebuild the brand-matching signals of legal entities from stored RERA snapshots';

    public function handle(BrandSignals $signals, ReraImportRunner $runner): int
    {
        $adapters = [];
        $count = 0;

        DB::transaction(function () use ($signals, $runner, &$adapters, &$count) {
            DeveloperEntitySignal::query()->delete();

            ReraRegistration::query()
                ->whereNotNull('latest_snapshot_id')
                ->with(['latestSnapshot:id,data_source_id,payload', 'latestSnapshot.dataSource:id,code', 'reraPromoter:id,developer_entity_id', 'reraPromoter.developerEntity:id'])
                ->lazyById(100)
                ->each(function (ReraRegistration $registration) use ($signals, $runner, &$adapters, &$count) {
                    $entity = $registration->reraPromoter?->developerEntity;
                    $snapshot = $registration->latestSnapshot;

                    if (! $entity || ! $snapshot?->dataSource) {
                        return;
                    }

                    $code = $snapshot->dataSource->code;
                    $adapters[$code] ??= $runner->adapter($code);
                    $signals->record($entity, $adapters[$code]->parse($snapshot->payload));
                    $count++;
                });
        });

        $this->info("Signals rebuilt from {$count} registration(s): ".DeveloperEntitySignal::count().' signal(s).');

        return self::SUCCESS;
    }
}
