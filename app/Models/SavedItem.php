<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** Table `saved_items` — columns and constraints live in its create_* migration. */
class SavedItem extends Model
{
    protected $table = 'saved_items';

    public const UPDATED_AT = null;

    protected $guarded = ['id'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function saveable(): MorphTo
    {
        return $this->morphTo(__FUNCTION__, 'saveable_type', 'saveable_id');
    }
}
