<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            UslugaSeeder::class,
            KategorijaSeeder::class,
            BrendSeeder::class,
        ]);
    }
}