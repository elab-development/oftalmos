<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $korisnici = [
            [
                'role' => 'ADMIN',
                'first_name' => env('SEED_ADMIN_FIRST_NAME'),
                'last_name' => env('SEED_ADMIN_LAST_NAME'),
                'email' => env('SEED_ADMIN_EMAIL'),
                'phone' => env('SEED_ADMIN_PHONE'),
                'password' => env('SEED_ADMIN_PASSWORD'),
            ],
            [
                'role' => 'EMPLOYEE',
                'first_name' => env('SEED_EMPLOYEE_FIRST_NAME'),
                'last_name' => env('SEED_EMPLOYEE_LAST_NAME'),
                'email' => env('SEED_EMPLOYEE_EMAIL'),
                'phone' => env('SEED_EMPLOYEE_PHONE'),
                'password' => env('SEED_EMPLOYEE_PASSWORD'),
            ],
            [
                'role' => 'PATIENT',
                'first_name' => env('SEED_PATIENT_FIRST_NAME'),
                'last_name' => env('SEED_PATIENT_LAST_NAME'),
                'email' => env('SEED_PATIENT_EMAIL'),
                'phone' => env('SEED_PATIENT_PHONE'),
                'password' => env('SEED_PATIENT_PASSWORD'),
            ],
        ];

        foreach ($korisnici as $korisnik) {
            if (empty($korisnik['email']) || empty($korisnik['password'])) {
                continue;
            }

            User::updateOrCreate(
                ['email' => $korisnik['email']],
                [
                    'first_name' => $korisnik['first_name'],
                    'last_name' => $korisnik['last_name'],
                    'phone' => $korisnik['phone'],
                    'password' => $korisnik['password'],
                    'role_id' => Role::where('name', $korisnik['role'])->value('id'),
                    'privacy_accepted_at' => $korisnik['role'] === 'PATIENT' ? now() : null,
                ]
            );
        }
    }
}
