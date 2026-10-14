<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_claim_requests` — columns and constraints live in its create_* migration. */
class DeveloperClaimRequest extends Model
{
    protected $table = 'developer_claim_requests';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'submitted_by' => 'integer',
            'reviewed_by' => 'integer',
            'reviewed_at' => 'datetime',
        ];
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function authorisationDocument(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'authorisation_document_id');
    }

    public function reviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
