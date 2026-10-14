<?php

namespace App\Models;

use App\Enums\AccessLevel;
use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_financials` — columns and constraints live in its create_* migration. */
class DeveloperFinancial extends Model
{
    protected $table = 'developer_financials';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'revenue' => 'decimal:2',
            'net_profit' => 'decimal:2',
            'net_worth' => 'decimal:2',
            'total_debt' => 'decimal:2',
            'source_kind' => SourceKind::class,
            'access_level' => AccessLevel::class,
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function developerEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'developer_entity_id');
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'document_id');
    }
}
