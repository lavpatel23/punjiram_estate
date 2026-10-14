<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_verification_checks` — columns and constraints live in its create_* migration. */
class DeveloperVerificationCheck extends Model
{
    use Auditable;

    protected $table = 'developer_verification_checks';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'checked_by' => 'integer',
            'checked_at' => 'datetime',
            'valid_until' => 'date',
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

    public function evidenceDocument(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'evidence_document_id');
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }

    public function checkedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_by');
    }
}
