<?php

namespace App\Models;

use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_memberships` — columns and constraints live in its create_* migration. */
class DeveloperMembership extends Model
{
    protected $table = 'developer_memberships';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'valid_from' => 'date',
            'valid_to' => 'date',
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function entity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'entity_id');
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'document_id');
    }
}
