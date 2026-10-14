<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `project_payment_plans` — columns and constraints live in its create_* migration. */
class ProjectPaymentPlan extends Model
{
    protected $table = 'project_payment_plans';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'milestones' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'document_id');
    }
}
