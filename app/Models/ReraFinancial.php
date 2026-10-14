<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_financials` — columns and constraints live in its create_* migration. */
class ReraFinancial extends Model
{
    protected $table = 'rera_financials';

    protected $guarded = ['id'];

    protected $hidden = ['designated_account_encrypted'];

    protected function casts(): array
    {
        return [
            'as_of_date' => 'date',
            'estimated_project_cost' => 'decimal:2',
            'land_cost' => 'decimal:2',
            'construction_cost' => 'decimal:2',
            'other_cost' => 'decimal:2',
            'amount_collected' => 'decimal:2',
            'amount_spent' => 'decimal:2',
            'loan_amount' => 'decimal:2',
            'loan_pct_of_cost' => 'decimal:2',
            'designated_account_encrypted' => 'encrypted',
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
