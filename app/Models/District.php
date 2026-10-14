<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `districts` — columns and constraints live in its create_* migration. */
class District extends Model
{
    protected $table = 'districts';

    protected $guarded = ['id'];

    public function state(): BelongsTo
    {
        return $this->belongsTo(State::class, 'state_id');
    }

    public function talukas(): HasMany
    {
        return $this->hasMany(Taluka::class, 'district_id');
    }

    public function cities(): HasMany
    {
        return $this->hasMany(City::class, 'district_id');
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(Address::class, 'district_id');
    }

    public function projectLandParcels(): HasMany
    {
        return $this->hasMany(ProjectLandParcel::class, 'district_id');
    }

    public function reraRegistrations(): HasMany
    {
        return $this->hasMany(ReraRegistration::class, 'district_id');
    }
}
