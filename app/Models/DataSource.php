<?php

namespace App\Models;

use App\Enums\SourceKind;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `data_sources` — columns and constraints live in its create_* migration. */
class DataSource extends Model
{
    protected $table = 'data_sources';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'kind' => SourceKind::class,
            'priority' => 'integer',
            'is_official' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function state(): BelongsTo
    {
        return $this->belongsTo(State::class, 'state_id');
    }

    public function scrapeRuns(): HasMany
    {
        return $this->hasMany(ScrapeRun::class, 'data_source_id');
    }

    public function sourceSnapshots(): HasMany
    {
        return $this->hasMany(SourceSnapshot::class, 'data_source_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class, 'data_source_id');
    }

    public function fieldProvenance(): HasMany
    {
        return $this->hasMany(FieldProvenance::class, 'data_source_id');
    }

    public function personRoles(): HasMany
    {
        return $this->hasMany(PersonRole::class, 'data_source_id');
    }

    public function developerComplianceRecords(): HasMany
    {
        return $this->hasMany(DeveloperComplianceRecord::class, 'data_source_id');
    }

    public function developerVerificationChecks(): HasMany
    {
        return $this->hasMany(DeveloperVerificationCheck::class, 'data_source_id');
    }

    public function reraAuthorities(): HasMany
    {
        return $this->hasMany(ReraAuthority::class, 'data_source_id');
    }

    public function legalCases(): HasMany
    {
        return $this->hasMany(LegalCase::class, 'data_source_id');
    }

    public function publicRecords(): HasMany
    {
        return $this->hasMany(PublicRecord::class, 'data_source_id');
    }
}
