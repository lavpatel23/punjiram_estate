<?php

namespace App\Models;

use App\Enums\LegalCaseOutcome;
use App\Enums\ReviewState;
use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `legal_cases` — columns and constraints live in its create_* migration. */
class LegalCase extends Model
{
    use Auditable, HasUuids;

    protected $table = 'legal_cases';

    protected $guarded = ['id', 'public_id'];

    protected function casts(): array
    {
        return [
            'filed_on' => 'date',
            'disposed_on' => 'date',
            'next_hearing_on' => 'date',
            'outcome' => LegalCaseOutcome::class,
            'source_kind' => SourceKind::class,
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

    public function court(): BelongsTo
    {
        return $this->belongsTo(Court::class, 'court_id');
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }

    public function reviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function parties(): HasMany
    {
        return $this->hasMany(LegalCaseParty::class, 'legal_case_id');
    }

    public function events(): HasMany
    {
        return $this->hasMany(LegalCaseEvent::class, 'legal_case_id');
    }
}
