<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** Table `field_provenance` — columns and constraints live in its create_* migration. */
class FieldProvenance extends Model
{
    protected $table = 'field_provenance';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'source_kind' => SourceKind::class,
            'verification_status' => VerificationStatus::class,
            'verified_by' => 'integer',
            'verified_at' => 'datetime',
            'is_current' => 'boolean',
        ];
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'document_id');
    }

    public function verifiedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function subject(): MorphTo
    {
        return $this->morphTo(__FUNCTION__, 'subject_type', 'subject_id');
    }
}
