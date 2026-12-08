<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ServiceRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150', Rule::unique('services')->ignore($this->route('service'))],
            'description' => 'required|string',
            'price' => 'required|numeric|gt:0',
            'duration_minutes' => 'required|integer|min:5',
            'is_active' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'Polje je obavezno.',
            'name.unique' => 'Usluga sa ovim nazivom već postoji.',
            'price.gt' => 'Cena mora biti veća od 0.',
            'duration_minutes.min' => 'Trajanje mora biti najmanje 5 minuta.',
        ];
    }
}
