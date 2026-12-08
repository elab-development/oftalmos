<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BrandRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100', Rule::unique('brands')->ignore($this->route('brand'))],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Naziv je obavezan.',
            'name.unique' => 'Brend sa ovim nazivom već postoji.',
        ];
    }
}
