<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => 'required|email|max:255|unique:users,email',
            'phone' => 'required|string|max:30',
            'password' => 'required|string|min:8',
            'privacy_accepted' => 'accepted',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'Polje je obavezno.',
            'email.email' => 'E-mail adresa nije ispravna.',
            'email.unique' => 'Korisnički nalog sa unetom e-mail adresom već postoji.',
            'password.min' => 'Lozinka mora imati najmanje 8 karaktera.',
            'privacy_accepted.accepted' => 'Potrebno je prihvatiti politiku privatnosti.',
        ];
    }
}
