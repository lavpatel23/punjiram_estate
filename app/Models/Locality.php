<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `localities` — columns and constraints live in its create_* migration. */
class Locality extends Model
{
    protected $table = 'localities';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'aliases' => 'array',
            'latitude' => 'decimal:6',
            'longitude' => 'decimal:6',
            'is_active' => 'boolean',
        ];
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class, 'city_id');
    }

    public function taluka(): BelongsTo
    {
        return $this->belongsTo(Taluka::class, 'taluka_id');
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Locality::class, 'parent_id');
    }

    public function localities(): HasMany
    {
        return $this->hasMany(Locality::class, 'parent_id');
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(Address::class, 'locality_id');
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class, 'locality_id');
    }
}
