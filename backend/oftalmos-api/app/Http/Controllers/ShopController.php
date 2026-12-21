<?php

namespace App\Http\Controllers;

use App\Models\Accessory;
use App\Models\Frame;
use App\Models\Review;
use Illuminate\Http\Request;

class ShopController extends Controller
{
    public function accessories()
    {
        return response()->json(Accessory::orderBy('name')->get());
    }

    public function storeReview(Request $request, Frame $frame)
    {
        $data = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'required|string|max:500',
        ], [
            'required' => 'Polje je obavezno.',
            'comment.max' => 'Komentar može imati najviše 500 karaktera.',
        ]);

        $review = Review::updateOrCreate(
            ['frame_id' => $frame->id, 'user_id' => $request->user()->id],
            $data
        );

        return response()->json([
            'message' => 'Recenzija je sačuvana.',
            'review' => $review,
        ], 201);
    }
}
