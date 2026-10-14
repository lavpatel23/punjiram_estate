<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `score_components` — columns and constraints live in its create_* migration. */
class ScoreComponent extends Model
{
    protected $table = 'score_components';

    public $timestamps = false;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'points' => 'decimal:2',
            'evidence' => 'array',
        ];
    }

    public function score(): BelongsTo
    {
        return $this->belongsTo(Score::class, 'score_id');
    }

    public function criterion(): BelongsTo
    {
        return $this->belongsTo(ScoreCriterion::class, 'criterion_id');
    }
}
