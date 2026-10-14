<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** Table `review_queue` — columns and constraints live in its create_* migration. */
class ReviewQueue extends Model
{
    protected $table = 'review_queue';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'priority' => 'integer',
            'assigned_to' => 'integer',
            'due_at' => 'datetime',
            'closed_at' => 'datetime',
            'closed_by' => 'integer',
            'meta' => 'array',
            'is_open' => 'boolean',
        ];
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function closedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    public function reviewable(): MorphTo
    {
        return $this->morphTo(__FUNCTION__, 'reviewable_type', 'reviewable_id');
    }

    public function reviewActions(): HasMany
    {
        return $this->hasMany(ReviewAction::class, 'review_queue_id');
    }
}
