<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `rera_certificate_submissions` — columns and constraints live in its create_* migration. */
class ReraCertificateSubmission extends Model
{
    protected $table = 'rera_certificate_submissions';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'submitted_on' => 'date',
            'has_architect_cert' => 'boolean',
            'has_engineer_cert' => 'boolean',
            'has_ca_cert' => 'boolean',
            'has_form8' => 'boolean',
        ];
    }

    public function reraRegistration(): BelongsTo
    {
        return $this->belongsTo(ReraRegistration::class, 'rera_registration_id');
    }

    public function sourceSnapshot(): BelongsTo
    {
        return $this->belongsTo(SourceSnapshot::class, 'source_snapshot_id');
    }
}
