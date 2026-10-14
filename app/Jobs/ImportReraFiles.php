<?php

namespace App\Jobs;

use App\Domain\Rera\ReraImportRunner;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/** Background RERA import (used by `rera:import --queue` and the admin "Start import" screen). */
class ImportReraFiles implements ShouldQueue
{
    use Queueable;

    public int $timeout = 3600;

    public int $tries = 1;

    /** @param list<string> $files @param array<string, mixed> $scope */
    public function __construct(
        public string $source,
        public array $files,
        public string $runType = 'manual',
        public ?int $userId = null,
        public array $scope = [],
    ) {}

    public function handle(ReraImportRunner $runner): void
    {
        $runner->run($this->source, $this->files, $this->runType, $this->userId, $this->scope);
    }
}
