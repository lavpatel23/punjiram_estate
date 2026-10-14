<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Table `amenities` — columns and constraints live in its create_* migration. */
class Amenity extends Model
{
    protected $table = 'amenities';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }
}
