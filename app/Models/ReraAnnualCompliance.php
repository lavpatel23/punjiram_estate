<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_annual_compliance` — columns and constraints live in its create_* migration. */
class ReraAnnualCompliance extends Model
{
    protected $table = 'rera_annual_compliance';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'filed_on' => 'date',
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
