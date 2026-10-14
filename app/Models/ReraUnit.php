<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_units` — columns and constraints live in its create_* migration. */
class ReraUnit extends Model
{
    protected $table = 'rera_units';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'carpet_area_sqm' => 'decimal:2',
            'balcony_area_sqm' => 'decimal:2',
            'as_of_date' => 'date',
            'agreement_date' => 'date',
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
