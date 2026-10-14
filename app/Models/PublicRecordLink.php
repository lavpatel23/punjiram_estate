<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** Table `public_record_links` — columns and constraints live in its create_* migration. */
class PublicRecordLink extends Model
{
    protected $table = 'public_record_links';

    protected $guarded = ['id'];

    public function publicRecord(): BelongsTo
    {
        return $this->belongsTo(PublicRecord::class, 'public_record_id');
    }

    public function linkable(): MorphTo
    {
        return $this->morphTo(__FUNCTION__, 'linkable_type', 'linkable_id');
    }
}
