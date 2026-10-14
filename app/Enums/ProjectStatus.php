<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Normalized project / tower status. */
enum ProjectStatus: string
{
    use HasValues;

    case Upcoming = 'upcoming';
    case Ongoing = 'ongoing';
    case Completed = 'completed';
    case Extended = 'extended';
    case Lapsed = 'lapsed';
    case Revoked = 'revoked';
    case OnHold = 'on_hold';
}
