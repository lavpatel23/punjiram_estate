<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/** Publishing workflow for developers and projects. */
enum PublishState: string
{
    use HasValues;

    case Draft = 'draft';
    case InReview = 'in_review';
    case Published = 'published';
    case Unpublished = 'unpublished';
    case Archived = 'archived';
}
