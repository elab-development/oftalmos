<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class KategorijaSeeder extends Seeder
{
    public function run(): void
    {
        $kategorije = [
            [
                'name' => 'Dečiji okviri',
                'description' => 'Okviri za decu.',
            ],
            [
                'name' => 'Okviri za odrasle',
                'description' => 'Okviri za odrasle.',
            ],
            [
                'name' => 'Obični okviri',
                'description' => 'Klasični okviri za naočare.',
            ],
            [
                'name' => 'Clip-on okviri',
                'description' => 'Okviri sa dodatkom za sunce.',
            ],
        ];

        foreach ($kategorije as $kategorija) {
            DB::table('categories')->updateOrInsert(
                ['name' => $kategorija['name']],
                [
                    'description' => $kategorija['description'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}