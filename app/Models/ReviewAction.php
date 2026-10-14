<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `review_actions` — columns and constraints live in its create_* migration. */
class ReviewAction extends Model
{
    protected $table = 'review_actions';

    public const UPDATED_AT = null;

    protected $guarded = ['id'];

    public function reviewQueue(): BelongsTo
    {
        return $this->belongsTo(ReviewQueue::class, 'review_queue_id');
    }

    public function actorUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }
}
