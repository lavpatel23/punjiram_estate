<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Who a court case went against — `legal_cases.status` only says whether it is still running. */
enum LegalCaseOutcome: string
{
    use HasValues;

    case Pending = 'pending';
    case AgainstDeveloper = 'against_developer';
    case InFavourOfDeveloper = 'in_favour_of_developer';
    case Settled = 'settled';
    case Unknown = 'unknown';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Still running',
            self::AgainstDeveloper => 'Decided against the developer',
            self::InFavourOfDeveloper => 'Decided in the developer\'s favour',
            self::Settled => 'Settled',
            self::Unknown => 'Outcome not known',
        };
    }
}
