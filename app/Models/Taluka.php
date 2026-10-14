<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `talukas` — columns and constraints live in its create_* migration. */
class Taluka extends Model
{
    protected $table = 'talukas';

    protected $guarded = ['id'];

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class, 'district_id');
    }

    public function localities(): HasMany
    {
        return $this->hasMany(Locality::class, 'taluka_id');
    }

    public function projectLandParcels(): HasMany
    {
        return $this->hasMany(ProjectLandParcel::class, 'taluka_id');
    }

    public function reraRegistrations(): HasMany
    {
        return $this->hasMany(ReraRegistration::class, 'taluka_id');
    }
}
