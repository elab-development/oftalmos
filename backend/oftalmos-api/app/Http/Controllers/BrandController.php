<?php

namespace App\Http\Controllers;

use App\Http\Requests\BrandRequest;
use App\Models\Brand;

class BrandController extends Controller
{
    public function index()
    {
        return response()->json(Brand::orderBy('name')->get());
    }

    public function show(Brand $brand)
    {
        return response()->json($brand);
    }

    public function store(BrandRequest $request)
    {
        $brand = Brand::create($request->validated());

        return response()->json([
            'message' => 'Sistem je zapamtio brend.',
            'brand' => $brand,
        ], 201);
    }

    public function update(BrandRequest $request, Brand $brand)
    {
        $brand->update($request->validated());

        return response()->json([
            'message' => 'Sistem je zapamtio izmene brenda.',
            'brand' => $brand,
        ]);
    }

    public function destroy(Brand $brand)
    {
        if ($brand->frames()->exists()) {
            return response()->json(['message' => 'Brend koji ima okvire ne može se obrisati.'], 409);
        }

        $brand->delete();

        return response()->json(['message' => 'Sistem je obrisao brend.']);
    }
}
