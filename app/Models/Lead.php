<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

/** Table `leads` — columns and constraints live in its create_* migration. */
class Lead extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'leads';

    protected $guarded = ['id', 'public_id'];

    protected function casts(): array
    {
        return [
            'budget_min' => 'decimal:2',
            'budget_max' => 'decimal:2',
            'consent_given' => 'boolean',
            'consent_at' => 'datetime',
            'assigned_to' => 'integer',
            'delivered_at' => 'datetime',
            'first_response_at' => 'datetime',
        ];
    }

    /** public_id is generated in PHP (ordered UUID); the bigint id stays the primary key. */
    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function duplicateOfLead(): BelongsTo
    {
        return $this->belongsTo(Lead::class, 'duplicate_of_lead_id');
    }

    public function leads(): HasMany
    {
        return $this->hasMany(Lead::class, 'duplicate_of_lead_id');
    }

    public function siteVisit(): HasOne
    {
        return $this->hasOne(SiteVisit::class, 'lead_id');
    }

    public function activities(): HasMany
    {
        return $this->hasMany(LeadActivity::class, 'lead_id');
    }
}
