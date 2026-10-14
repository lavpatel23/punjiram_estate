<?php

namespace App\Models;

use App\Enums\ProjectStatus;
use App\Enums\PublishState;
use App\Enums\VerificationStatus;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Table `projects` — columns and constraints live in its create_* migration. */
class Project extends Model
{
    use Auditable, HasUuids, SoftDeletes;

    protected $table = 'projects';

    protected $guarded = ['id', 'public_id'];

    protected $attributes = ['locked_fields' => '[]'];

    protected function casts(): array
    {
        return [
            'status' => ProjectStatus::class,
            'latitude' => 'decimal:6',
            'longitude' => 'decimal:6',
            'land_area_sqm' => 'decimal:2',
            'total_towers' => 'integer',
            'max_floors' => 'integer',
            'total_units' => 'integer',
            'open_space_pct' => 'decimal:2',
            'launch_date' => 'date',
            'marketed_possession_date' => 'date',
            'bhk_options' => 'array',
            'unit_types' => 'array',
            'locked_fields' => 'array',
            'price_min' => 'decimal:2',
            'price_max' => 'decimal:2',
            'price_per_sqft_min' => 'decimal:2',
            'price_per_sqft_max' => 'decimal:2',
            'price_on_request' => 'boolean',
            'price_updated_at' => 'datetime',
            'carpet_sqft_min' => 'decimal:2',
            'carpet_sqft_max' => 'decimal:2',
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

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function promoterEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'promoter_entity_id');
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class, 'city_id');
    }

    public function locality(): BelongsTo
    {
        return $this->belongsTo(Locality::class, 'locality_id');
    }

    public function publishedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'published_by');
    }

    public function developerAwards(): HasMany
    {
        return $this->hasMany(DeveloperAward::class, 'project_id');
    }

    public function parties(): HasMany
    {
        return $this->hasMany(ProjectParty::class, 'project_id');
    }

    public function landParcels(): HasMany
    {
        return $this->hasMany(ProjectLandParcel::class, 'project_id');
    }

    public function towers(): HasMany
    {
        return $this->hasMany(ProjectTower::class, 'project_id');
    }

    public function configurations(): HasMany
    {
        return $this->hasMany(ProjectConfiguration::class, 'project_id');
    }

    public function priceHistory(): HasMany
    {
        return $this->hasMany(ProjectPriceHistory::class, 'project_id');
    }

    public function priceComponents(): HasMany
    {
        return $this->hasMany(ProjectPriceComponent::class, 'project_id');
    }

    public function paymentPlans(): HasMany
    {
        return $this->hasMany(ProjectPaymentPlan::class, 'project_id');
    }

    public function professionals(): HasMany
    {
        return $this->hasMany(ProjectProfessional::class, 'project_id');
    }

    public function leadSetting(): HasOne
    {
        return $this->hasOne(ProjectLeadSetting::class, 'project_id');
    }

    public function reraRegistrations(): HasMany
    {
        return $this->hasMany(ReraRegistration::class, 'project_id');
    }

    public function reraComplaints(): HasMany
    {
        return $this->hasMany(ReraComplaint::class, 'project_id');
    }

    public function reraRelatedProjects(): HasMany
    {
        return $this->hasMany(ReraRelatedProject::class, 'linked_project_id');
    }

    public function constructionUpdates(): HasMany
    {
        return $this->hasMany(ProjectConstructionUpdate::class, 'project_id');
    }

    public function legalCaseParties(): HasMany
    {
        return $this->hasMany(LegalCaseParty::class, 'project_id');
    }

    public function leads(): HasMany
    {
        return $this->hasMany(Lead::class, 'project_id');
    }

    public function siteVisits(): HasMany
    {
        return $this->hasMany(SiteVisit::class, 'project_id');
    }

    public function amenities(): BelongsToMany
    {
        return $this->belongsToMany(Amenity::class, 'project_amenities')
            ->using(ProjectAmenity::class)
            ->withPivot(['status', 'details', 'source_kind', 'verification_status'])
            ->withTimestamps();
    }

    public function media(): MorphMany
    {
        return $this->morphMany(Media::class, 'mediable');
    }

    /** The registration shown on the project page (one project may have several, e.g. phases). */
    public function primaryRegistration(): HasOne
    {
        return $this->hasOne(ReraRegistration::class, 'project_id')->where('is_primary', true);
    }
}
