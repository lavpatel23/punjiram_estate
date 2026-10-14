<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `project_price_components` — columns and constraints live in its create_* migration. */
class ProjectPriceComponent extends Model
{
    protected $table = 'project_price_components';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'is_included_in_price' => 'boolean',
            'source_kind' => SourceKind::class,
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }
}
