<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Table `category_pages` — columns and constraints live in its create_* migration. */
class CategoryPage extends Model
{
    use Auditable;

    protected $table = 'category_pages';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'is_indexed' => 'boolean',
            'is_published' => 'boolean',
            'updated_by' => 'integer',
        ];
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class, 'city_id');
    }

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /** The public path this copy belongs to: /ahmedabad or /ahmedabad/3-bhk-apartments. */
    public function path(): string
    {
        return '/'.trim($this->city->slug.'/'.$this->slug, '/');
    }
}
