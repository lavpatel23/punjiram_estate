<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `score_methodologies` — columns and constraints live in its create_* migration. */
class ScoreMethodology extends Model
{
    protected $table = 'score_methodologies';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'config' => 'array',
            'is_active' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function scoreCriteria(): HasMany
    {
        return $this->hasMany(ScoreCriterion::class, 'methodology_id');
    }

    public function scores(): HasMany
    {
        return $this->hasMany(Score::class, 'methodology_id');
    }
}
