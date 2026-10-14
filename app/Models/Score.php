<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** Table `scores` — columns and constraints live in its create_* migration. */
class Score extends Model
{
    protected $table = 'scores';

    public $timestamps = false;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'total_score' => 'decimal:2',
            'data_coverage_pct' => 'decimal:2',
            'computed_at' => 'datetime',
            'is_current' => 'boolean',
            'is_published' => 'boolean',
        ];
    }

    public function methodology(): BelongsTo
    {
        return $this->belongsTo(ScoreMethodology::class, 'methodology_id');
    }

    public function subject(): MorphTo
    {
        return $this->morphTo(__FUNCTION__, 'subject_type', 'subject_id');
    }

    public function components(): HasMany
    {
        return $this->hasMany(ScoreComponent::class, 'score_id');
    }
}
