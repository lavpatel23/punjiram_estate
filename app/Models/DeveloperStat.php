<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_stats` — columns and constraints live in its create_* migration. */
class DeveloperStat extends Model
{
    protected $table = 'developer_stats';

    protected $primaryKey = 'developer_id';

    public $incrementing = false;

    public $timestamps = false;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'total_projects' => 'integer',
            'completed' => 'integer',
            'ongoing' => 'integer',
            'upcoming' => 'integer',
            'extended' => 'integer',
            'lapsed_or_revoked' => 'integer',
            'completed_on_time' => 'integer',
            'completed_after_original_date' => 'integer',
            'projects_ever_extended' => 'integer',
            'currently_delayed' => 'integer',
            'avg_delay_days_completed' => 'decimal:1',
            'total_units' => 'integer',
            'units_delivered' => 'integer',
            'rera_registrations' => 'integer',
            'rera_complaints_total' => 'integer',
            'rera_complaints_pending' => 'integer',
            'rera_orders_total' => 'integer',
            'legal_cases_total' => 'integer',
            'public_records_total' => 'integer',
            'public_documents_total' => 'integer',
            'cities_present' => 'integer',
            'first_project_year' => 'integer',
            'computed_at' => 'datetime',
        ];
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }
}
