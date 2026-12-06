<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UslugaSeeder extends Seeder
{
    public function run(): void
    {
        $usluge = [
            [
                'name' => 'Kompletan oftalmološki pregled',
                'description' => 'Obuhvata merenje očnog pritiska, pregled na biomikroskopu, pregled očnog dna i određivanje dioptrije.',
                'price' => 5000,
                'duration_minutes' => 45,
                'is_active' => true,
            ],
            [
                'name' => 'Merenje očnog pritiska',
                'description' => 'Merenje očnog pritiska.',
                'price' => 2000,
                'duration_minutes' => 10,
                'is_active' => true,
            ],
            [
                'name' => 'Pregled na biomikroskopu',
                'description' => 'Pregled oka na biomikroskopu.',
                'price' => 2000,
                'duration_minutes' => 10,
                'is_active' => true,
            ],
            [
                'name' => 'Pregled očnog dna',
                'description' => 'Pregled očnog dna.',
                'price' => 2000,
                'duration_minutes' => 10,
                'is_active' => true,
            ],
            [
                'name' => 'Određivanje dioptrije',
                'description' => 'Određivanje dioptrije.',
                'price' => 2000,
                'duration_minutes' => 10,
                'is_active' => true,
            ],
            [
                'name' => 'Zapaljenje oka',
                'description' => 'Pregled zbog zapaljenja oka.',
                'price' => 2000,
                'duration_minutes' => 10,
                'is_active' => true,
            ],
            [
                'name' => 'Teže zapaljenje oka',
                'description' => 'Pregled zbog težeg zapaljenja oka.',
                'price' => 5000,
                'duration_minutes' => 15,
                'is_active' => true,
            ],
            [
                'name' => 'Lakša povreda oka',
                'description' => 'Pregled zbog lakše povrede oka.',
                'price' => 3000,
                'duration_minutes' => 15,
                'is_active' => true,
            ],
            [
                'name' => 'Teža povreda oka',
                'description' => 'Pregled zbog teže povrede oka.',
                'price' => 5000,
                'duration_minutes' => 30,
                'is_active' => true,
            ],
            [
                'name' => 'Kontrolni pregled',
                'description' => 'Kontrolni oftalmološki pregled.',
                'price' => 2000,
                'duration_minutes' => 10,
                'is_active' => true,
            ],
        ];

        foreach ($usluge as $usluga) {
            DB::table('services')->updateOrInsert(
                ['name' => $usluga['name']],
                [
                    ...$usluga,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }
    }
}
