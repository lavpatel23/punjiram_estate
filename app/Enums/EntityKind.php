<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Legal form of a developer entity. */
enum EntityKind: string
{
    use HasValues;

    case Individual = 'individual';
    case Proprietorship = 'proprietorship';
    case Partnership = 'partnership';
    case Llp = 'llp';
    case PrivateLimited = 'private_limited';
    case PublicLimited = 'public_limited';
    case Trust = 'trust';
    case Society = 'society';
    case Huf = 'huf';
    case Cooperative = 'cooperative';
    case Government = 'government';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Llp => 'LLP',
            self::Huf => 'HUF',
            self::PrivateLimited => 'Private limited company',
            self::PublicLimited => 'Public limited company',
            default => ucfirst(str_replace('_', ' ', $this->value)),
        };
    }
}
