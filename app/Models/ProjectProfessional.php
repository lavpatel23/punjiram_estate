<?php

namespace App\Models;

use App\Enums\SourceKind;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `project_professionals` — columns and constraints live in its create_* migration. */
class ProjectProfessional extends Model
{
    protected $table = 'project_professionals';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'source_kind' => SourceKind::class,
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    public function professional(): BelongsTo
    {
        return $this->belongsTo(Professional::class, 'professional_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }
}
