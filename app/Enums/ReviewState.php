<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Admin review state of imported / submitted records. */
enum ReviewState: string
{
    use HasValues;

    case PendingReview = 'pending_review';
    case Approved = 'approved';
    case Rejected = 'rejected';
    case NeedsInfo = 'needs_info';
    case Superseded = 'superseded';
}
