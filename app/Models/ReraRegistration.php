<?php

namespace App\Models;

use App\Enums\ProjectStatus;
use App\Enums\ReviewState;
use App\Enums\VerificationStatus;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `rera_registrations` — columns and constraints live in its create_* migration. */
class ReraRegistration extends Model
{
    use Auditable;

    protected $table = 'rera_registrations';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'is_primary' => 'boolean',
            'normalized_status' => ProjectStatus::class,
            'registration_date' => 'date',
            'valid_until' => 'date',
            'proposed_start_date' => 'date',
            'original_completion_date' => 'date',
            'revised_completion_date' => 'date',
            'actual_completion_date' => 'date',
            'extension_count' => 'integer',
            'land_area_sqm' => 'decimal:2',
            'built_up_area_sqm' => 'decimal:2',
            'open_area_sqm' => 'decimal:2',
            'carpet_area_sqm_min' => 'decimal:2',
            'carpet_area_sqm_max' => 'decimal:2',
            'total_units' => 'integer',
            'total_buildings' => 'integer',
            'plan_approved_on' => 'date',
            'is_redevelopment' => 'boolean',
            'is_affordable_housing' => 'boolean',
            'boundary_geojson' => 'array',
            'qpr_required_count' => 'integer',
            'qpr_complied_count' => 'integer',
            'qpr_defaulted_count' => 'integer',
            'annual_required_count' => 'integer',
            'annual_complied_count' => 'integer',
            'annual_defaulted_count' => 'integer',
            'pe_compliance_verified' => 'boolean',
            'first_fetched_at' => 'datetime',
            'last_fetched_at' => 'datetime',
            'last_changed_at' => 'datetime',
            'verification_status' => VerificationStatus::class,
            'review_state' => ReviewState::class,
            'verified_by' => 'integer',
            'last_verified_at' => 'datetime',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function reraAuthority(): BelongsTo
    {
        return $this->belongsTo(ReraAuthority::class, 'rera_authority_id');
    }

    public function reraPromoter(): BelongsTo
    {
        return $this->belongsTo(ReraPromoter::class, 'rera_promoter_id');
    }

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class, 'district_id');
    }

    public function taluka(): BelongsTo
    {
        return $this->belongsTo(Taluka::class, 'taluka_id');
    }

    public function latestSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'latest_snapshot_id');
    }

    public function verifiedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function reraFieldChanges(): HasMany
    {
        return $this->hasMany(ReraFieldChange::class, 'rera_registration_id');
    }

    public function reraInventory(): HasMany
    {
        return $this->hasMany(ReraInventory::class, 'rera_registration_id');
    }

    public function reraUnits(): HasMany
    {
        return $this->hasMany(ReraUnit::class, 'rera_registration_id');
    }

    public function reraFinancials(): HasMany
    {
        return $this->hasMany(ReraFinancial::class, 'rera_registration_id');
    }

    public function reraApplications(): HasMany
    {
        return $this->hasMany(ReraApplication::class, 'rera_registration_id');
    }

    public function reraQuarterlyReports(): HasMany
    {
        return $this->hasMany(ReraQuarterlyReport::class, 'rera_registration_id');
    }

    public function reraAnnualCompliance(): HasMany
    {
        return $this->hasMany(ReraAnnualCompliance::class, 'rera_registration_id');
    }

    public function reraComplaints(): HasMany
    {
        return $this->hasMany(ReraComplaint::class, 'rera_registration_id');
    }

    public function reraOrders(): HasMany
    {
        return $this->hasMany(ReraOrder::class, 'rera_registration_id');
    }

    public function reraBlocks(): HasMany
    {
        return $this->hasMany(ReraBlock::class, 'rera_registration_id');
    }

    public function reraApprovalsOnRecord(): HasMany
    {
        return $this->hasMany(ReraApprovalOnRecord::class, 'rera_registration_id');
    }

    public function reraCertificateSubmissions(): HasMany
    {
        return $this->hasMany(ReraCertificateSubmission::class, 'rera_registration_id');
    }

    public function reraRelatedProjects(): HasMany
    {
        return $this->hasMany(ReraRelatedProject::class, 'rera_registration_id');
    }
}
