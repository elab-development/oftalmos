<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Service;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AppointmentService
{
    public function freeSlots(Service $service, string $date): array
    {
        $day = Carbon::parse($date);

        if (! in_array($day->dayOfWeekIso, config('clinic.working_days'))) {
            return [];
        }

        $appointments = Appointment::with('service')
            ->where('date', $date)
            ->whereIn('status', ['pending', 'confirmed'])
            ->get();

        $time = Carbon::parse($date.' '.config('clinic.opening_time'));
        $closing = Carbon::parse($date.' '.config('clinic.closing_time'));
        $slots = [];

        while ($time->copy()->addMinutes($service->duration_minutes) <= $closing) {
            if ($time > now() && ! $this->isTaken($appointments, $time, $service->duration_minutes)) {
                $slots[] = $time->format('H:i');
            }

            $time->addMinutes($service->duration_minutes);
        }

        return $slots;
    }

    public function book(array $data): Appointment
    {
        return DB::transaction(function () use ($data) {
            Appointment::where('date', $data['date'])
                ->whereIn('status', ['pending', 'confirmed'])
                ->lockForUpdate()
                ->get();

            $service = Service::findOrFail($data['service_id']);

            if (! $service->is_active) {
                abort(422, 'Izabrana usluga trenutno nije dostupna.');
            }

            if (! in_array($data['time'], $this->freeSlots($service, $data['date']))) {
                abort(409, 'Izabrani termin nije slobodan. Izaberite drugi termin.');
            }

            return Appointment::create($data);
        });
    }

    private function isTaken($appointments, Carbon $start, int $minutes): bool
    {
        $end = $start->copy()->addMinutes($minutes);

        foreach ($appointments as $appointment) {
            $otherStart = Carbon::parse($appointment->date->format('Y-m-d').' '.$appointment->time);
            $otherEnd = $otherStart->copy()->addMinutes($appointment->service->duration_minutes);

            if ($start < $otherEnd && $otherStart < $end) {
                return true;
            }
        }

        return false;
    }
}
