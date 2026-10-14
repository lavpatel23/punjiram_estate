<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_blocks` — columns and constraints live in its create_* migration. */
class ReraBlock extends Model
{
    protected $table = 'rera_blocks';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'progress_pct' => 'decimal:2',
            'common_amenities_pct' => 'decimal:2',
            'progress_as_of' => 'date',
            'bu_oc_received_on' => 'date',
        ];
    }

    public function reraRegistration(): BelongsTo
    {
        return $this->belongsTo(ReraRegistration::class, 'rera_registration_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }
}
