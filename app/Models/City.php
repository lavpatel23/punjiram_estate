<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `cities` — columns and constraints live in its create_* migration. */
class City extends Model
{
    protected $table = 'cities';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'tier' => 'integer',
            'latitude' => 'decimal:6',
            'longitude' => 'decimal:6',
            'is_active' => 'boolean',
        ];
    }

    public function state(): BelongsTo
    {
        return $this->belongsTo(State::class, 'state_id');
    }

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class, 'district_id');
    }

    public function localities(): HasMany
    {
        return $this->hasMany(Locality::class, 'city_id');
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(Address::class, 'city_id');
    }

    public function developers(): HasMany
    {
        return $this->hasMany(Developer::class, 'hq_city_id');
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class, 'city_id');
    }

    public function professionals(): HasMany
    {
        return $this->hasMany(Professional::class, 'city_id');
    }

    public function courts(): HasMany
    {
        return $this->hasMany(Court::class, 'city_id');
    }
}
