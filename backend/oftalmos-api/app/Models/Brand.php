<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Brand extends Model
{
    protected $fillable = [
        'name',
        'logo_path',
    ];

    public function frames(): HasMany
    {
        return $this->hasMany(Frame::class);
    }
}