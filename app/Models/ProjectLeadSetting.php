<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `project_lead_settings` — columns and constraints live in its create_* migration. */
class ProjectLeadSetting extends Model
{
    protected $table = 'project_lead_settings';

    protected $primaryKey = 'project_id';

    public $incrementing = false;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'notify_emails' => 'array',
            'notify_phones' => 'array',
            'site_visit_enabled' => 'boolean',
            'site_visit_slots' => 'array',
            'auto_ack_enabled' => 'boolean',
            'updated_by' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
