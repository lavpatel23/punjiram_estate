<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `score_criteria` — columns and constraints live in its create_* migration. */
class ScoreCriterion extends Model
{
    protected $table = 'score_criteria';

    public $timestamps = false;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'config' => 'array',
            'weight' => 'decimal:2',
            'max_points' => 'decimal:2',
            'sort_order' => 'integer',
        ];
    }

    public function methodology(): BelongsTo
    {
        return $this->belongsTo(ScoreMethodology::class, 'methodology_id');
    }
}
