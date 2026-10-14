<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `professionals` — columns and constraints live in its create_* migration. */
class Professional extends Model
{
    protected $table = 'professionals';

    protected $guarded = ['id'];

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class, 'city_id');
    }

    public function projectProfessionals(): HasMany
    {
        return $this->hasMany(ProjectProfessional::class, 'professional_id');
    }
}
