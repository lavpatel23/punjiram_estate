<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Badge shown next to every public fact. */
enum VerificationStatus: string
{
    use HasValues;

    case Verified = 'verified';
    case SourceAvailable = 'source_available';
    case DeveloperProvided = 'developer_provided';
    case UnderReview = 'under_review';
    case PublicRecord = 'public_record';
    case Disputed = 'disputed';
    case Unverified = 'unverified';
    case Rejected = 'rejected';
}
