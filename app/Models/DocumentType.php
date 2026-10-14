<?php

namespace App\Models;

use App\Enums\AccessLevel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Table `document_types` — columns and constraints live in its create_* migration. */
class DocumentType extends Model
{
    protected $table = 'document_types';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'default_access_level' => AccessLevel::class,
            'required_for_onboarding' => 'boolean',
            'has_expiry' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class, 'document_type_id');
    }
}
