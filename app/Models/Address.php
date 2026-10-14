<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** Table `addresses` — columns and constraints live in its create_* migration. */
class Address extends Model
{
    protected $table = 'addresses';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:6',
            'longitude' => 'decimal:6',
            'source_kind' => SourceKind::class,
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function locality(): BelongsTo
    {
        return $this->belongsTo(Locality::class, 'locality_id');
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class, 'city_id');
    }

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class, 'district_id');
    }

    public function state(): BelongsTo
    {
        return $this->belongsTo(State::class, 'state_id');
    }

    public function addressable(): MorphTo
    {
        return $this->morphTo(__FUNCTION__, 'addressable_type', 'addressable_id');
    }
}
