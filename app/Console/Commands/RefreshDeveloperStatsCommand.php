<?php

namespace App\Console\Commands;

use App\Domain\Developers\TrackRecordService;
use App\Models\Developer;
use Illuminate\Console\Command;

class RefreshDeveloperStatsCommand extends Command
{
    protected $signature = 'developers:refresh-stats {developer? : developer id or slug (default: all)}';

    protected $description = 'Recompute developer track records (developer_stats) from published projects and records';

    public function handle(TrackRecordService $service): int
    {
        if ($key = $this->argument('developer')) {
            $developer = Developer::where('slug', $key)->orWhere('id', is_numeric($key) ? (int) $key : 0)->firstOrFail();
            $service->refresh($developer);
            $this->info("Track record refreshed for {$developer->brand_name}.");

            return self::SUCCESS;
        }

        $this->info('Track record refreshed for '.$service->refreshAll().' developer(s).');

        return self::SUCCESS;
    }
}
