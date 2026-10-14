<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `legal_case_events` — columns and constraints live in its create_* migration. */
class LegalCaseEvent extends Model
{
    protected $table = 'legal_case_events';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'event_date' => 'date',
        ];
    }

    public function legalCase(): BelongsTo
    {
        return $this->belongsTo(LegalCase::class, 'legal_case_id');
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class, 'document_id');
    }
}
