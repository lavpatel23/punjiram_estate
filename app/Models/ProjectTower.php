<?php

namespace App\Models;

use App\Enums\ProjectStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `project_towers` — columns and constraints live in its create_* migration. */
class ProjectTower extends Model
{
    protected $table = 'project_towers';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'floors_above_ground' => 'integer',
            'basements' => 'integer',
            'total_units' => 'integer',
            'status' => ProjectStatus::class,
            'expected_completion' => 'date',
            'sort_order' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function projectConfigurations(): HasMany
    {
        return $this->hasMany(ProjectConfiguration::class, 'tower_id');
    }

    public function projectConstructionUpdates(): HasMany
    {
        return $this->hasMany(ProjectConstructionUpdate::class, 'tower_id');
    }
}
