<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_contacts` — columns and constraints live in its create_* migration. */
class DeveloperContact extends Model
{
    protected $table = 'developer_contacts';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
        ];
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function entity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class, 'entity_id');
    }
}
