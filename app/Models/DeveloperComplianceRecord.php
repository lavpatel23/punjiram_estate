<?php

namespace App\Models;

use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_compliance_records` — columns and constraints live in its create_* migration. */
class DeveloperComplianceRecord extends Model
{
    protected $table = 'developer_compliance_records';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'checked_at' => 'datetime',
            'valid_until' => 'date',
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function developerEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'developer_entity_id');
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }
}
