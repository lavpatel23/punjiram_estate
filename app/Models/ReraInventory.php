<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_inventory` — columns and constraints live in its create_* migration. */
class ReraInventory extends Model
{
    protected $table = 'rera_inventory';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'carpet_area_sqm' => 'decimal:2',
            'total_units' => 'integer',
            'booked_units' => 'integer',
            'available_units' => 'integer',
            'as_of_date' => 'date',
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
