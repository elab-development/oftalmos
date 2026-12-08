<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PhoneAppointmentRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'service_id' => 'required|exists:services,id',
            'date' => 'required|date_format:Y-m-d|after_or_equal:today',
            'time' => 'required|date_format:H:i',
            'contact_name' => 'required|string|max:150',
            'contact_phone' => 'required|string|max:30',
            'note' => 'nullable|string|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'Polje je obavezno.',
            'date.after_or_equal' => 'Termin ne može biti u prošlosti.',
            'date.date_format' => 'Datum nije ispravan.',
            'time.date_format' => 'Vreme nije ispravno.',
        ];
    }
}
