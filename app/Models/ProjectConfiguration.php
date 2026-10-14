<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `project_configurations` — columns and constraints live in its create_* migration. */
class ProjectConfiguration extends Model
{
    use Auditable;

    protected $table = 'project_configurations';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'bhk' => 'decimal:1',
            'carpet_sqft_min' => 'decimal:2',
            'carpet_sqft_max' => 'decimal:2',
            'builtup_sqft' => 'decimal:2',
            'super_builtup_sqft' => 'decimal:2',
            'total_units' => 'integer',
            'available_units' => 'integer',
            'price_min' => 'decimal:2',
            'price_max' => 'decimal:2',
            'price_per_sqft' => 'decimal:2',
            'price_on_request' => 'boolean',
            'source_kind' => SourceKind::class,
            'verification_status' => VerificationStatus::class,
            'sort_order' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function tower(): BelongsTo
    {
        return $this->belongsTo(ProjectTower::class, 'tower_id');
    }

    public function floorPlanMedia(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'floor_plan_media_id');
    }

    public function projectPriceHistory(): HasMany
    {
        return $this->hasMany(ProjectPriceHistory::class, 'configuration_id');
    }
}
