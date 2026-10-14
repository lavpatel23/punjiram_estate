<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_quarterly_reports` — columns and constraints live in its create_* migration. */
class ReraQuarterlyReport extends Model
{
    protected $table = 'rera_quarterly_reports';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'quarter' => 'integer',
            'period_start' => 'date',
            'period_end' => 'date',
            'due_date' => 'date',
            'filed_on' => 'date',
            'construction_progress_pct' => 'decimal:2',
            'financial_progress_pct' => 'decimal:2',
            'units_booked_cumulative' => 'integer',
            'amount_received_cumulative' => 'decimal:2',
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
