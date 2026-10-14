<?php

namespace App\Models;

use App\Enums\RecordImpact;
use App\Enums\ReviewState;
use App\Enums\VerificationStatus;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Table `public_records` — columns and constraints live in its create_* migration. */
class PublicRecord extends Model
{
    use Auditable, HasUuids, SoftDeletes;

    protected $table = 'public_records';

    protected $guarded = ['id', 'public_id'];

    protected function casts(): array
    {
        return [
            'impact' => RecordImpact::class,
            'published_on' => 'date',
            'verification_status' => VerificationStatus::class,
            'review_state' => ReviewState::class,
            'reviewed_by' => 'integer',
            'reviewed_at' => 'datetime',
            'is_published' => 'boolean',
        ];
    }

    /** public_id is generated in PHP (ordered UUID); the bigint id stays the primary key. */
    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }

    public function reviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function links(): HasMany
    {
        return $this->hasMany(PublicRecordLink::class, 'public_record_id');
    }
}
