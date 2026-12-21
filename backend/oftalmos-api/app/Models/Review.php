<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    protected $fillable = [
        'frame_id',
        'user_id',
        'rating',
        'comment',
    ];

    public function frame(): BelongsTo
    {
        return $this->belongsTo(Frame::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
