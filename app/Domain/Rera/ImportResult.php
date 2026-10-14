<?php

namespace App\Domain\Rera;

use App\Models\ReraRegistration;

final class ImportResult
{
    public function __construct(
        public readonly ImportOutcome $outcome,
        public readonly ReraRegistration $registration,
        public readonly int $changedFields = 0,
    ) {}
}
