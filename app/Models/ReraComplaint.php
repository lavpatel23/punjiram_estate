<?php

namespace App\Models;

use App\Enums\ReviewState;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `rera_complaints` — columns and constraints live in its create_* migration. */
class ReraComplaint extends Model
{
    protected $table = 'rera_complaints';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'filed_on' => 'date',
            'disposed_on' => 'date',
            'verification_status' => VerificationStatus::class,
            'review_state' => ReviewState::class,
            'is_published' => 'boolean',
        ];
    }

    public function reraAuthority(): BelongsTo
    {
        return $this->belongsTo(ReraAuthority::class, 'rera_authority_id');
    }

    public function reraRegistration(): BelongsTo
    {
        return $this->belongsTo(ReraRegistration::class, 'rera_registration_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function reraPromoter(): BelongsTo
    {
        return $this->belongsTo(ReraPromoter::class, 'rera_promoter_id');
    }

    public function developerEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'developer_entity_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }

    public function reraOrders(): HasMany
    {
        return $this->hasMany(ReraOrder::class, 'rera_complaint_id');
    }
}
