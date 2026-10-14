<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `duplicate_candidates` — columns and constraints live in its create_* migration. */
class DuplicateCandidate extends Model
{
    protected $table = 'duplicate_candidates';

    public const UPDATED_AT = null;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'similarity' => 'decimal:3',
            'match_reasons' => 'array',
            'resolved_by' => 'integer',
            'resolved_at' => 'datetime',
        ];
    }

    public function resolvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }
}
