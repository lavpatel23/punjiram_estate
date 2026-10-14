<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/** Table `states` — columns and constraints live in its create_* migration. */
class State extends Model
{
    protected $table = 'states';

    protected $guarded = ['id'];

    public function districts(): HasMany
    {
        return $this->hasMany(District::class, 'state_id');
    }

    public function cities(): HasMany
    {
        return $this->hasMany(City::class, 'state_id');
    }

    public function dataSources(): HasMany
    {
        return $this->hasMany(DataSource::class, 'state_id');
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(Address::class, 'state_id');
    }

    public function developerEntities(): HasMany
    {
        return $this->hasMany(DeveloperEntity::class, 'registration_state_id');
    }

    public function reraAuthority(): HasOne
    {
        return $this->hasOne(ReraAuthority::class, 'state_id');
    }

    public function courts(): HasMany
    {
        return $this->hasMany(Court::class, 'state_id');
    }
}
