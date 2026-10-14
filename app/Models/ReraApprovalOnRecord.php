<?php

namespace App\Models;

use App\Enums\ApprovalType;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_approvals_on_record` — columns and constraints live in its create_* migration. */
class ReraApprovalOnRecord extends Model
{
    protected $table = 'rera_approvals_on_record';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'approval_type' => ApprovalType::class,
            'issued_on' => 'date',
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function reraRegistration(): BelongsTo
    {
        return $this->belongsTo(ReraRegistration::class, 'rera_registration_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }
}
