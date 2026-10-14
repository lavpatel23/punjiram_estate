<?php

namespace App\Models;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `person_roles` — columns and constraints live in its create_* migration. */
class PersonRole extends Model
{
    use Auditable;

    protected $table = 'person_roles';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'appointed_on' => 'date',
            'ceased_on' => 'date',
            'is_highlighted' => 'boolean',
            'display_order' => 'integer',
            'source_kind' => SourceKind::class,
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function person(): BelongsTo
    {
        return $this->belongsTo(Person::class, 'person_id');
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function developerEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'developer_entity_id');
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }
}
