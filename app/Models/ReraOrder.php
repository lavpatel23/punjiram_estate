<?php

namespace App\Models;

use App\Enums\ReviewState;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_orders` — columns and constraints live in its create_* migration. */
class ReraOrder extends Model
{
    protected $table = 'rera_orders';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'order_date' => 'date',
            'penalty_amount' => 'decimal:2',
            'verification_status' => VerificationStatus::class,
            'review_state' => ReviewState::class,
            'is_published' => 'boolean',
        ];
    }

    public function reraAuthority(): BelongsTo
    {
        return $this->belongsTo(ReraAuthority::class, 'rera_authority_id');
    }

    public function reraComplaint(): BelongsTo
    {
        return $this->belongsTo(ReraComplaint::class, 'rera_complaint_id');
    }

    public function reraRegistration(): BelongsTo
    {
        return $this->belongsTo(ReraRegistration::class, 'rera_registration_id');
    }

    public function developerEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'developer_entity_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }
}
