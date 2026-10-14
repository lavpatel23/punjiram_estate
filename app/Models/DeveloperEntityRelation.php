<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_entity_relations` — columns and constraints live in its create_* migration. */
class DeveloperEntityRelation extends Model
{
    protected $table = 'developer_entity_relations';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'source_kind' => SourceKind::class,
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function entity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'entity_id');
    }

    public function relatedEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'related_entity_id');
    }
}
