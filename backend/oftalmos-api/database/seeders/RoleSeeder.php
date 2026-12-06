<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'name' => 'PATIENT',
                'description' => 'Registrovani pacijent',
            ],
            [
                'name' => 'EMPLOYEE',
                'description' => 'Zaposleni u oftalmološkoj ordinaciji',
            ],
            [
                'name' => 'ADMIN',
                'description' => 'Administrator sistema',
            ],
        ];

        foreach ($roles as $role) {
            DB::table('roles')->updateOrInsert(
                ['name' => $role['name']],
                [
                    'description' => $role['description'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
