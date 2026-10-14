<?php

namespace App\Models;

use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `developer_awards` — columns and constraints live in its create_* migration. */
class DeveloperAward extends Model
{
    protected $table = 'developer_awards';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'award_year' => 'integer',
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(Developer::class, 'developer_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }
}
