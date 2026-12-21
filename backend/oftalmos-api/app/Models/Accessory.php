<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Accessory extends Model
{
    protected $fillable = [
        'name',
        'price',
        'is_upgrade',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'is_upgrade' => 'boolean',
        ];
    }
}
