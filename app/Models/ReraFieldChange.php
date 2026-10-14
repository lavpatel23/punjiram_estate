<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_field_changes` — columns and constraints live in its create_* migration. */
class ReraFieldChange extends Model
{
    protected $table = 'rera_field_changes';

    public $timestamps = false;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'is_significant' => 'boolean',
            'detected_at' => 'datetime',
            'acknowledged_by' => 'integer',
            'acknowledged_at' => 'datetime',
        ];
    }

    public function reraRegistration(): BelongsTo
    {
        return $this->belongsTo(ReraRegistration::class, 'rera_registration_id');
    }

    public function fromSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'from_snapshot_id');
    }

    public function toSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'to_snapshot_id');
    }

    public function acknowledgedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'acknowledged_by');
    }
}
