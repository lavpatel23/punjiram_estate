<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `site_visits` — columns and constraints live in its create_* migration. */
class SiteVisit extends Model
{
    protected $table = 'site_visits';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'requested_date' => 'date',
            'confirmed_for' => 'datetime',
            'visitors_count' => 'integer',
            'pickup_required' => 'boolean',
            'confirmed_by' => 'integer',
        ];
    }

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class, 'lead_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function confirmedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'confirmed_by');
    }
}
