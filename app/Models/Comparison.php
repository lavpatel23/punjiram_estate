<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `comparisons` — columns and constraints live in its create_* migration. */
class Comparison extends Model
{
    use HasUuids;

    protected $table = 'comparisons';

    public const UPDATED_AT = null;

    protected $guarded = ['id', 'public_id'];

    protected function casts(): array
    {
        return [
            'item_ids' => 'array',
        ];
    }

    /** public_id is generated in PHP (ordered UUID); the bigint id stays the primary key. */
    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
