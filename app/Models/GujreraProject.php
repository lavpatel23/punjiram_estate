<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Table `gujrera_projects` — the scraper's landing table (raw portal data, internal only).
 * Rows are written by the scraper's SQL dumps, read by `rera:import-staging`.
 */
class GujreraProject extends Model
{
    protected $table = 'gujrera_projects';

    protected $guarded = ['id'];

    protected $hidden = ['scrapped_data'];

    protected function casts(): array
    {
        return [
            'scrapped_data' => 'array',
            'scraped_at' => 'datetime',
            'imported_at' => 'datetime',
        ];
    }
}
