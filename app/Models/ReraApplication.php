<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_applications` — columns and constraints live in its create_* migration. */
class ReraApplication extends Model
{
    protected $table = 'rera_applications';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'applied_on' => 'date',
            'decision_date' => 'date',
            'extended_until' => 'date',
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
