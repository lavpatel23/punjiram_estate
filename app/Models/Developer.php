<?php

namespace App\Models;

use App\Enums\PublishState;
use App\Enums\VerificationStatus;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Table `developers` — columns and constraints live in its create_* migration. */
class Developer extends Model
{
    use Auditable, HasUuids, SoftDeletes;

    protected $table = 'developers';

    protected $guarded = ['id', 'public_id'];

    protected function casts(): array
    {
        return [
            'founded_year' => 'integer',
            'claimed_at' => 'datetime',
            'claimed_by' => 'integer',
            'verification_status' => VerificationStatus::class,
            'last_verified_at' => 'datetime',
            'publish_state' => PublishState::class,
            'published_at' => 'datetime',
            'published_by' => 'integer',
            'is_featured' => 'boolean',
        ];
    }

    /** public_id is generated in PHP (ordered UUID); the bigint id stays the primary key. */
    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    public function hqCity(): BelongsTo
    {
        return $this->belongsTo(City::class, 'hq_city_id');
    }

    public function claimedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'claimed_by');
    }

    public function publishedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'published_by');
    }

    public function entities(): HasMany
    {
        return $this->hasMany(DeveloperEntity::class, 'developer_id');
    }

    public function personRoles(): HasMany
    {
        return $this->hasMany(PersonRole::class, 'developer_id');
    }

    public function contacts(): HasMany
    {
        return $this->hasMany(DeveloperContact::class, 'developer_id');
    }

    public function links(): HasMany
    {
        return $this->hasMany(DeveloperLink::class, 'developer_id');
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(DeveloperMembership::class, 'developer_id');
    }

    public function awards(): HasMany
    {
        return $this->hasMany(DeveloperAward::class, 'developer_id');
    }

    public function verificationChecks(): HasMany
    {
        return $this->hasMany(DeveloperVerificationCheck::class, 'developer_id');
    }

    public function users(): HasMany
    {
        return $this->hasMany(DeveloperUser::class, 'developer_id');
    }

    public function claimRequests(): HasMany
    {
        return $this->hasMany(DeveloperClaimRequest::class, 'developer_id');
    }

    public function stats(): HasOne
    {
        return $this->hasOne(DeveloperStat::class, 'developer_id');
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class, 'developer_id');
    }

    public function recordResponses(): HasMany
    {
        return $this->hasMany(RecordResponse::class, 'developer_id');
    }

    public function leads(): HasMany
    {
        return $this->hasMany(Lead::class, 'developer_id');
    }

    public function media(): MorphMany
    {
        return $this->morphMany(Media::class, 'mediable');
    }
}
