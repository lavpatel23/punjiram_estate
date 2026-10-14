<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_users` — columns and constraints live in its create_* migration. */
class DeveloperUser extends Model
{
    protected $table = 'developer_users';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'invited_by' => 'integer',
            'invited_at' => 'datetime',
            'accepted_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function invitedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }
}
