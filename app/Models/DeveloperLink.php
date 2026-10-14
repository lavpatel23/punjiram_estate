<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_links` — columns and constraints live in its create_* migration. */
class DeveloperLink extends Model
{
    protected $table = 'developer_links';

    protected $guarded = ['id'];

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }
}
