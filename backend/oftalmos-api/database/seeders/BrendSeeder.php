<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BrendSeeder extends Seeder
{
    public function run(): void
    {
        $brendovi = [
            'Tabu',
            'Song',
            'Anabel Lee',
            'Boghart',
            'Romeo',
            'Liu Jo',
            'Calvin Klein',
            'Reserve',
            'Emporio Sport',
            'Metro',
            'Solo',
            'ActionMan',
        ];

        foreach ($brendovi as $brend) {
            DB::table('brands')->updateOrInsert(
                ['name' => $brend],
                [
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }
    }
}