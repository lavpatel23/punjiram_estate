<?php

namespace App\Models;

use App\Enums\EntityKind;
use App\Enums\VerificationStatus;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Table `developer_entities` — columns and constraints live in its create_* migration. */
class DeveloperEntity extends Model
{
    use Auditable, HasUuids, SoftDeletes;

    protected $table = 'developer_entities';

    protected $guarded = ['id', 'public_id'];

    protected $hidden = ['pan_encrypted', 'pan_hash'];

    protected function casts(): array
    {
        return [
            'entity_kind' => EntityKind::class,
            'date_of_incorporation' => 'date',
            'pan_encrypted' => 'encrypted',
            'mca_last_checked_at' => 'datetime',
            'gst_last_checked_at' => 'datetime',
            'is_primary_entity' => 'boolean',
            'verification_status' => VerificationStatus::class,
            'verified_at' => 'datetime',
        ];
    }

    /** public_id is generated in PHP (ordered UUID); the bigint id stays the primary key. */
    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function registrationState(): BelongsTo
    {
        return $this->belongsTo(State::class, 'registration_state_id');
    }

    public function relationsByEntity(): HasMany
    {
        return $this->hasMany(DeveloperEntityRelation::class, 'entity_id');
    }

    public function relationsByRelatedEntity(): HasMany
    {
        return $this->hasMany(DeveloperEntityRelation::class, 'related_entity_id');
    }

    public function signals(): HasMany
    {
        return $this->hasMany(DeveloperEntitySignal::class);
    }

    public function personRoles(): HasMany
    {
        return $this->hasMany(PersonRole::class, 'developer_entity_id');
    }

    public function developerContacts(): HasMany
    {
        return $this->hasMany(DeveloperContact::class, 'entity_id');
    }

    public function developerMemberships(): HasMany
    {
        return $this->hasMany(DeveloperMembership::class, 'entity_id');
    }

    public function developerComplianceRecords(): HasMany
    {
        return $this->hasMany(DeveloperComplianceRecord::class, 'developer_entity_id');
    }

    public function developerFinancials(): HasMany
    {
        return $this->hasMany(DeveloperFinancial::class, 'developer_entity_id');
    }

    public function developerVerificationChecks(): HasMany
    {
        return $this->hasMany(DeveloperVerificationCheck::class, 'entity_id');
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class, 'promoter_entity_id');
    }

    public function projectParties(): HasMany
    {
        return $this->hasMany(ProjectParty::class, 'developer_entity_id');
    }

    public function reraPromoters(): HasMany
    {
        return $this->hasMany(ReraPromoter::class, 'developer_entity_id');
    }

    public function reraComplaints(): HasMany
    {
        return $this->hasMany(ReraComplaint::class, 'developer_entity_id');
    }

    public function reraOrders(): HasMany
    {
        return $this->hasMany(ReraOrder::class, 'developer_entity_id');
    }

    public function legalCaseParties(): HasMany
    {
        return $this->hasMany(LegalCaseParty::class, 'developer_entity_id');
    }
}
