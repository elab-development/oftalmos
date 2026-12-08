<?php

namespace App\Http\Controllers;

use App\Http\Requests\ServiceRequest;
use App\Models\Service;

class ServiceController extends Controller
{
    public function index()
    {
        return response()->json(Service::orderBy('name')->get());
    }

    public function show(Service $service)
    {
        return response()->json($service);
    }

    public function store(ServiceRequest $request)
    {
        $service = Service::create($request->validated());

        return response()->json([
            'message' => 'Sistem je zapamtio uslugu.',
            'service' => $service,
        ], 201);
    }

    public function update(ServiceRequest $request, Service $service)
    {
        $service->update($request->validated());

        return response()->json([
            'message' => 'Sistem je zapamtio izmene usluge.',
            'service' => $service,
        ]);
    }

    public function destroy(Service $service)
    {
        if ($service->appointments()->exists()) {
            return response()->json(['message' => 'Usluga koja ima preglede ne može se obrisati.'], 409);
        }

        $service->delete();

        return response()->json(['message' => 'Sistem je obrisao uslugu.']);
    }
}
