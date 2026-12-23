<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FrameRequest extends FormRequest
{
    public function rules(): array
    {
        $cenaDo = 5000;

        if ($this->price_from == 5000) {
            $cenaDo = 7500;
        }

        if ($this->price_from == 7500) {
            $cenaDo = 15000;
        }

        return [
            'category_id' => 'required|exists:categories,id',
            'brand_id' => 'required|exists:brands,id',
            'model_code' => ['required', 'string', 'max:50', Rule::unique('frames')->ignore($this->route('frame'))],
            'name' => 'required|string|max:150',
            'shape' => 'required|string|max:50',
            'material' => 'required|string|max:50',
            'color' => 'required|string|max:50',
            'gender' => 'required|in:male,female,unisex,kids',
            'price_from' => 'required|numeric|in:1900,5000,7500',
            'price_to' => 'required|numeric|in:'.$cenaDo,
            'description' => 'nullable|string',
            'is_available' => 'boolean',
            'image' => 'nullable|image|max:2048',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'Polje je obavezno.',
            'model_code.unique' => 'Okvir sa ovom šifrom modela već postoji.',
            'price_from.in' => 'Izaberite jednu od ponuđenih cenovnih kategorija.',
            'price_to.in' => 'Izaberite jednu od ponuđenih cenovnih kategorija.',
            'image.image' => 'Fotografija mora biti slika.',
            'image.max' => 'Fotografija može imati najviše 2 MB.',
        ];
    }
}
