<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_entity_signals` — columns and constraints live in its create_* migration. */
class DeveloperEntitySignal extends Model
{
    protected $table = 'developer_entity_signals';

    protected $guarded = ['id'];

    public function developerEntity(): BelongsTo
    {
        return $this->belongsTo(DeveloperEntity::class);
    }
}
