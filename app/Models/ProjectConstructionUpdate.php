<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `project_construction_updates` — columns and constraints live in its create_* migration. */
class ProjectConstructionUpdate extends Model
{
    protected $table = 'project_construction_updates';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'as_of_date' => 'date',
            'progress_pct' => 'decimal:2',
            'source_kind' => SourceKind::class,
            'verification_status' => VerificationStatus::class,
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

    public function reraQpr(): BelongsTo
    {
        return $this->belongsTo(ReraQuarterlyReport::class, 'rera_qpr_id');
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'document_id');
    }
}
