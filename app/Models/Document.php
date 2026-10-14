<?php

namespace App\Models;

use App\Enums\AccessLevel;
use App\Enums\ReviewState;
use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Table `documents` — columns and constraints live in its create_* migration. */
class Document extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'documents';

    protected $guarded = ['id', 'public_id'];

    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
            'page_count' => 'integer',
            'version_no' => 'integer',
            'access_level' => AccessLevel::class,
            'source_kind' => SourceKind::class,
            'issued_on' => 'date',
            'valid_from' => 'date',
            'expires_at' => 'date',
            'uploaded_by' => 'integer',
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

    public function documentType(): BelongsTo
    {
        return $this->belongsTo(DocumentType::class, 'document_type_id');
    }

    public function previousVersion(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'previous_version_id');
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }

    public function uploadedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function reviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function documentable(): MorphTo
    {
        return $this->morphTo(__FUNCTION__, 'documentable_type', 'documentable_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class, 'previous_version_id');
    }

    public function accessGrants(): HasMany
    {
        return $this->hasMany(DocumentAccessGrant::class, 'document_id');
    }

    public function accessRequests(): HasMany
    {
        return $this->hasMany(DocumentAccessRequest::class, 'document_id');
    }

    public function accessLogs(): HasMany
    {
        return $this->hasMany(DocumentAccessLog::class, 'document_id');
    }

    public function fieldProvenance(): HasMany
    {
        return $this->hasMany(FieldProvenance::class, 'document_id');
    }

    public function developerMemberships(): HasMany
    {
        return $this->hasMany(DeveloperMembership::class, 'document_id');
    }

    public function developerFinancials(): HasMany
    {
        return $this->hasMany(DeveloperFinancial::class, 'document_id');
    }

    public function developerVerificationChecks(): HasMany
    {
        return $this->hasMany(DeveloperVerificationCheck::class, 'evidence_document_id');
    }

    public function developerClaimRequests(): HasMany
    {
        return $this->hasMany(DeveloperClaimRequest::class, 'authorisation_document_id');
    }

    public function projectPriceHistory(): HasMany
    {
        return $this->hasMany(ProjectPriceHistory::class, 'document_id');
    }

    public function projectPaymentPlans(): HasMany
    {
        return $this->hasMany(ProjectPaymentPlan::class, 'document_id');
    }

    public function projectConstructionUpdates(): HasMany
    {
        return $this->hasMany(ProjectConstructionUpdate::class, 'document_id');
    }

    public function legalCaseEvents(): HasMany
    {
        return $this->hasMany(LegalCaseEvent::class, 'document_id');
    }

    public function recordResponses(): HasMany
    {
        return $this->hasMany(RecordResponse::class, 'document_id');
    }
}
