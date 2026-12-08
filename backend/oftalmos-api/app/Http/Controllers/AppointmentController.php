<?php

namespace App\Http\Controllers;

use App\Http\Requests\AppointmentRequest;
use App\Http\Requests\PhoneAppointmentRequest;
use App\Models\Appointment;
use App\Models\Service;
use App\Services\AppointmentService;
use Carbon\Carbon;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    public function availableSlots(Request $request, AppointmentService $appointmentService)
    {
        $request->validate([
            'service_id' => 'required|exists:services,id',
            'date' => 'required|date_format:Y-m-d|after_or_equal:today',
        ], [
            'required' => 'Polje je obavezno.',
            'date.after_or_equal' => 'Datum ne može biti u prošlosti.',
        ]);

        $service = Service::find($request->service_id);
        $slots = $appointmentService->freeSlots($service, $request->date);

        return response()->json(['slots' => $slots]);
    }

    public function store(AppointmentRequest $request, AppointmentService $appointmentService)
    {
        $user = $request->user();

        $data = $request->validated();
        $data['patient_id'] = $user->id;
        $data['contact_name'] = $request->contact_name ?? $user->first_name.' '.$user->last_name;
        $data['contact_phone'] = $request->contact_phone ?? $user->phone;
        $data['source'] = 'online';
        $data['status'] = 'pending';

        $appointment = $appointmentService->book($data);

        return response()->json([
            'message' => 'Zahtev za pregled je uspešno poslat.',
            'appointment' => $appointment->load('service'),
        ], 201);
    }

    public function storePhone(PhoneAppointmentRequest $request, AppointmentService $appointmentService)
    {
        $data = $request->validated();
        $data['source'] = 'phone';
        $data['status'] = 'confirmed';

        $appointment = $appointmentService->book($data);

        return response()->json([
            'message' => 'Termin je zapamćen.',
            'appointment' => $appointment->load('service'),
        ], 201);
    }

    public function mine(Request $request)
    {
        $appointments = $request->user()->appointments()
            ->with('service')
            ->orderBy('date', 'desc')
            ->orderBy('time', 'desc')
            ->get();

        return response()->json($appointments);
    }

    public function cancel(Request $request, Appointment $appointment)
    {
        if ($appointment->patient_id !== $request->user()->id) {
            return response()->json(['message' => 'Nemate pravo pristupa.'], 403);
        }

        if (! in_array($appointment->status, ['pending', 'confirmed'])) {
            return response()->json(['message' => 'Pregled ne može da se otkaže.'], 409);
        }

        $start = Carbon::parse($appointment->date->format('Y-m-d').' '.$appointment->time);

        if ($start < now()->addHours(24)) {
            return response()->json(['message' => 'Pregled se može otkazati najkasnije 24 sata pre termina. Pozovite ordinaciju.'], 409);
        }

        $appointment->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Pregled je otkazan.',
            'appointment' => $appointment,
        ]);
    }

    public function index(Request $request)
    {
        $query = Appointment::with(['service', 'patient']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('date')) {
            $query->where('date', $request->date);
        }

        if ($request->filled('source')) {
            $query->where('source', $request->source);
        }

        return response()->json($query->orderBy('date')->orderBy('time')->get());
    }

    public function updateStatus(Request $request, Appointment $appointment)
    {
        $request->validate([
            'status' => 'required|in:confirmed,rejected,completed',
        ], [
            'status.in' => 'Izabrani status nije dozvoljen.',
        ]);

        $allowed = [
            'pending' => ['confirmed', 'rejected'],
            'confirmed' => ['completed'],
        ];

        if (! in_array($request->status, $allowed[$appointment->status] ?? [])) {
            return response()->json(['message' => 'Status pregleda ne može da se promeni.'], 409);
        }

        $appointment->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Status pregleda je promenjen.',
            'appointment' => $appointment->load(['service', 'patient']),
        ]);
    }
}
