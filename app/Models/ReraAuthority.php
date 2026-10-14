<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `rera_authorities` — columns and constraints live in its create_* migration. */
class ReraAuthority extends Model
{
    protected $table = 'rera_authorities';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'is_integrated' => 'boolean',
        ];
    }

    public function state(): BelongsTo
    {
        return $this->belongsTo(State::class, 'state_id');
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }

    public function reraPromoters(): HasMany
    {
        return $this->hasMany(ReraPromoter::class, 'rera_authority_id');
    }

    public function reraRegistrations(): HasMany
    {
        return $this->hasMany(ReraRegistration::class, 'rera_authority_id');
    }

    public function reraComplaints(): HasMany
    {
        return $this->hasMany(ReraComplaint::class, 'rera_authority_id');
    }

    public function reraOrders(): HasMany
    {
        return $this->hasMany(ReraOrder::class, 'rera_authority_id');
    }
}
