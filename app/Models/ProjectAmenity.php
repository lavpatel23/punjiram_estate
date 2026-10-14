<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;

/** Table `project_amenities` — columns and constraints live in its create_* migration. */
class ProjectAmenity extends Pivot
{
    protected $table = 'project_amenities';

    public $incrementing = false;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'source_kind' => SourceKind::class,
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function amenity(): BelongsTo
    {
        return $this->belongsTo(Amenity::class, 'amenity_id');
    }
}
