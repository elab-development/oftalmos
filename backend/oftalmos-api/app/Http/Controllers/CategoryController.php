<?php

namespace App\Http\Controllers;

use App\Http\Requests\CategoryRequest;
use App\Models\Category;

class CategoryController extends Controller
{
    public function index()
    {
        return response()->json(Category::orderBy('name')->get());
    }

    public function show(Category $category)
    {
        return response()->json($category);
    }

    public function store(CategoryRequest $request)
    {
        $category = Category::create($request->validated());

        return response()->json([
            'message' => 'Sistem je zapamtio kategoriju.',
            'category' => $category,
        ], 201);
    }

    public function update(CategoryRequest $request, Category $category)
    {
        $category->update($request->validated());

        return response()->json([
            'message' => 'Sistem je zapamtio izmene kategorije.',
            'category' => $category,
        ]);
    }

    public function destroy(Category $category)
    {
        if ($category->frames()->exists()) {
            return response()->json(['message' => 'Kategorija koja ima okvire ne može se obrisati.'], 409);
        }

        $category->delete();

        return response()->json(['message' => 'Sistem je obrisao kategoriju.']);
    }
}
