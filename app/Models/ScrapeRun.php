<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `scrape_runs` — columns and constraints live in its create_* migration. */
class ScrapeRun extends Model
{
    protected $table = 'scrape_runs';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'scope' => 'array',
            'triggered_by' => 'integer',
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
            'items_found' => 'integer',
            'items_new' => 'integer',
            'items_changed' => 'integer',
            'items_failed' => 'integer',
        ];
    }

    public function dataSource(): BelongsTo
    {
        return $this->belongsTo(DataSource::class, 'data_source_id');
    }

    public function triggeredBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'triggered_by');
    }

    public function sourceSnapshots(): HasMany
    {
        return $this->hasMany(SourceSnapshot::class, 'scrape_run_id');
    }
}
