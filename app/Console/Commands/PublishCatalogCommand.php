<?php

namespace App\Console\Commands;

use App\Domain\Catalog\BulkPublisher;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;

/**
 *   php artisan catalog:publish-all --dry-run      what would happen
 *   php artisan catalog:publish-all                link companies to brands, publish builders and projects
 *   php artisan catalog:publish-all --revert=2026-10-13T10:15:00+05:30   take one run back
 */
class PublishCatalogCommand extends Command
{
    protected $signature = 'catalog:publish-all
        {--dry-run : only show what would be linked and published}
        {--as= : email of the staff member recorded as publisher (default: first super admin)}
        {--revert= : the published_at timestamp a previous run printed, to unpublish that run}
        {--force : do not ask for confirmation}';

    protected $description = 'Link every RERA company to a developer brand and publish all builders and projects';

    public function handle(BulkPublisher $publisher): int
    {
        $actor = $this->option('as')
            ? User::where('email', $this->option('as'))->first()
            : User::role('super_admin')->orderBy('id')->first();

        if (! $actor) {
            $this->error('No staff account to record as publisher. Pass --as=email.');

            return self::FAILURE;
        }

        if ($revert = $this->option('revert')) {
            $result = $publisher->revert($actor, CarbonImmutable::parse($revert));
            $this->info("Unpublished {$result['projects']} projects and {$result['developers']} developers from the run at {$revert}.");

            return self::SUCCESS;
        }

        $plan = $publisher->plan();
        $this->table(['Step', 'Count'], [
            ['Brand groups to apply', $plan['groups']],
            ['Groups skipped (members already in different brands)', $plan['groups_skipped']],
            ['New brands to create', $plan['brands_created']],
            ['Companies to link', $plan['entities_linked']],
            ['Projects to publish (about)', $plan['projects']],
        ]);

        if ($this->option('dry-run')) {
            return self::SUCCESS;
        }

        if (! $this->option('force') && ! $this->confirm("Publish as {$actor->email}? Everything goes live; verification badges keep their real state.", true)) {
            return self::FAILURE;
        }

        $bar = $this->output->createProgressBar();
        $result = $publisher->run($actor, fn () => $bar->advance());
        $bar->finish();
        $this->newLine(2);

        $this->table(['Result', 'Count'], collect($result)->except('published_at')->map(fn ($v, $k) => [str_replace('_', ' ', $k), $v])->values()->all());
        $this->info("Run timestamp: {$result['published_at']}");
        $this->line("To undo: php artisan catalog:publish-all --revert={$result['published_at']}");

        return self::SUCCESS;
    }
}
