<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Who may see a document. */
enum AccessLevel: string
{
    use HasValues;

    case Public = 'public';
    case RegisteredUser = 'registered_user';
    case Controlled = 'controlled';
    case Restricted = 'restricted';
    case Internal = 'internal';
}
