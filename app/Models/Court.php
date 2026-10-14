<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `courts` — columns and constraints live in its create_* migration. */
class Court extends Model
{
    protected $table = 'courts';

    protected $guarded = ['id'];

    public function state(): BelongsTo
    {
        return $this->belongsTo(State::class, 'state_id');
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class, 'city_id');
    }

    public function legalCases(): HasMany
    {
        return $this->hasMany(LegalCase::class, 'court_id');
    }
}
