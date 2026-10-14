<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Whether a public record counts against the subject in the PUNJIRAM Score. Set by a reviewer. */
enum RecordImpact: string
{
    use HasValues;

    case Neutral = 'neutral';
    case Adverse = 'adverse';
}
