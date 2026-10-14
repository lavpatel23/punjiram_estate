<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Table `people` — columns and constraints live in its create_* migration. */
class Person extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'people';

    protected $guarded = ['id', 'public_id'];

    protected function casts(): array
    {
        return [
            'photo_source_kind' => SourceKind::class,
            'is_public_profile' => 'boolean',
            'verification_status' => VerificationStatus::class,
        ];
    }

    /** public_id is generated in PHP (ordered UUID); the bigint id stays the primary key. */
    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    public function roles(): HasMany
    {
        return $this->hasMany(PersonRole::class, 'person_id');
    }

    public function projectParties(): HasMany
    {
        return $this->hasMany(ProjectParty::class, 'person_id');
    }

    public function legalCaseParties(): HasMany
    {
        return $this->hasMany(LegalCaseParty::class, 'person_id');
    }
}
