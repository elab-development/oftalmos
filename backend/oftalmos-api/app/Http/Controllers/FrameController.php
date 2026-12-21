<?php

namespace App\Http\Controllers;

use App\Http\Requests\FrameRequest;
use App\Models\Frame;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class FrameController extends Controller
{
    public function index(Request $request)
    {
        $query = Frame::with(['category', 'brand'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews');

        if ($request->filled('search')) {
            $search = '%'.$request->search.'%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', $search)
                    ->orWhereHas('brand', function ($b) use ($search) {
                        $b->where('name', 'like', $search);
                    });
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('brand_id')) {
            $query->where('brand_id', $request->brand_id);
        }

        if ($request->filled('shape')) {
            $query->where('shape', $request->shape);
        }

        if ($request->filled('gender')) {
            $query->where('gender', $request->gender);
        }

        if ($request->filled('price_min')) {
            $query->where('price_to', '>=', $request->price_min);
        }

        if ($request->filled('price_max')) {
            $query->where('price_from', '<=', $request->price_max);
        }

        if ($request->sort === 'price_asc') {
            $query->orderBy('price_from');
        } elseif ($request->sort === 'price_desc') {
            $query->orderBy('price_from', 'desc');
        } elseif ($request->sort === 'name') {
            $query->orderBy('name');
        } else {
            $query->orderBy('created_at', 'desc');
        }

        return response()->json($query->get());
    }

    public function show(Frame $frame)
    {
        $frame->load(['category', 'brand', 'reviews.user:id,first_name']);

        return response()->json($frame);
    }

    public function store(FrameRequest $request)
    {
        $data = $request->validated();
        $data['created_by'] = $request->user()->id;

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('frames', 'public');
        }

        $frame = Frame::create($data);

        return response()->json([
            'message' => 'Sistem je zapamtio okvir.',
            'frame' => $frame->load(['category', 'brand']),
        ], 201);
    }

    public function update(FrameRequest $request, Frame $frame)
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            if ($frame->image_path) {
                Storage::disk('public')->delete($frame->image_path);
            }

            $data['image_path'] = $request->file('image')->store('frames', 'public');
        }

        $frame->update($data);

        return response()->json([
            'message' => 'Sistem je zapamtio izmene okvira.',
            'frame' => $frame->load(['category', 'brand']),
        ]);
    }

    public function destroy(Frame $frame)
    {
        if ($frame->image_path) {
            Storage::disk('public')->delete($frame->image_path);
        }

        $frame->delete();

        return response()->json(['message' => 'Sistem je obrisao okvir.']);
    }
}
