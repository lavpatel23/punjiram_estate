<?php

namespace App\Models;

use App\Enums\SourceKind;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `project_price_history` — columns and constraints live in its create_* migration. */
class ProjectPriceHistory extends Model
{
    protected $table = 'project_price_history';

    public const UPDATED_AT = null;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'effective_date' => 'date',
            'price_min' => 'decimal:2',
            'price_max' => 'decimal:2',
            'price_per_sqft' => 'decimal:2',
            'source_kind' => SourceKind::class,
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function configuration(): BelongsTo
    {
        return $this->belongsTo(ProjectConfiguration::class, 'configuration_id');
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'document_id');
    }
}
