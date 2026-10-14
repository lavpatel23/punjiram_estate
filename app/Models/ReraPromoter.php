<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `rera_promoters` — columns and constraints live in its create_* migration. */
class ReraPromoter extends Model
{
    protected $table = 'rera_promoters';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'registered_on_portal' => 'date',
            'group_profile' => 'array',
            'match_confidence' => 'decimal:3',
            'matched_by' => 'integer',
            'matched_at' => 'datetime',
            'first_seen_at' => 'datetime',
            'last_seen_at' => 'datetime',
        ];
    }

    public function reraAuthority(): BelongsTo
    {
        return $this->belongsTo(ReraAuthority::class, 'rera_authority_id');
    }

    public function developerEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'developer_entity_id');
    }

    public function matchedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'matched_by');
    }

    public function latestSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'latest_snapshot_id');
    }

    public function reraRegistrations(): HasMany
    {
        return $this->hasMany(ReraRegistration::class, 'rera_promoter_id');
    }

    public function reraComplaints(): HasMany
    {
        return $this->hasMany(ReraComplaint::class, 'rera_promoter_id');
    }
}
