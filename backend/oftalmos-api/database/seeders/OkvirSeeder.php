<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Frame;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class OkvirSeeder extends Seeder
{
    public function run(): void
    {
        $okviri = [
            [
                'model_code' => 'AL-204',
                'name' => 'AL-204 Lila / Rose Gold',
                'category' => 'Okviri za odrasle',
                'brand' => 'Anabel Lee',
                'shape' => 'Mačkasti',
                'material' => 'Acetat i metal',
                'color' => 'Prozirno lila',
                'gender' => 'female',
                'price_from' => 5000,
                'price_to' => 7500,
                'description' => 'Ženski dioptrijski okvir sa metalnim ručkicama.',
                'image' => 'al-204.jpeg',
            ],
            [
                'model_code' => 'AL-305',
                'name' => 'AL-305 Havana / Zlatno-siva',
                'category' => 'Okviri za odrasle',
                'brand' => 'Anabel Lee',
                'shape' => 'Okrugli',
                'material' => 'Acetat',
                'color' => 'Havana / Zlatno-siva',
                'gender' => 'unisex',
                'price_from' => 5000,
                'price_to' => 7500,
                'description' => 'Unisex dioptrijski okvir od dvobojnog acetata.',
                'image' => 'al-305.jpeg',
            ],
            [
                'model_code' => 'TB-101',
                'name' => 'TB-101 Siva / Drvo',
                'category' => 'Okviri za odrasle',
                'brand' => 'Tabu',
                'shape' => 'Pravougaoni',
                'material' => 'Acetat i drvo',
                'color' => 'Prozirno siva',
                'gender' => 'male',
                'price_from' => 5000,
                'price_to' => 7500,
                'description' => 'Muški dioptrijski okvir sa drvenim detaljem na ručkicama.',
                'image' => 'tb-101.jpeg',
            ],
            [
                'model_code' => 'TB-205',
                'name' => 'TB-205 Clip-on Zelena / Crna',
                'category' => 'Clip-on okviri',
                'brand' => 'Tabu',
                'shape' => 'Mačkasti',
                'material' => 'Acetat',
                'color' => 'Prozirno zelena',
                'gender' => 'female',
                'price_from' => 7500,
                'price_to' => 15000,
                'description' => 'Ženski okvir sa magnetnim tamnim dodatkom za sunce.',
                'image' => 'tb-205.jpeg',
            ],
            [
                'model_code' => 'AM-101',
                'name' => 'AM-101 Plava / Narandžasta',
                'category' => 'Dečiji okviri',
                'brand' => 'ActionMan',
                'shape' => 'Pravougaoni',
                'material' => 'Metal i plastika',
                'color' => 'Plava / Narandžasta',
                'gender' => 'kids',
                'price_from' => 1900,
                'price_to' => 5000,
                'description' => 'Lagan i izdržljiv dečiji okvir, uz originalnu futrolu.',
                'image' => 'am-101.webp',
            ],
            [
                'model_code' => 'AM-102',
                'name' => 'AM-102 Crvena / Providna / Bela',
                'category' => 'Dečiji okviri',
                'brand' => 'ActionMan',
                'shape' => 'Pravougaoni',
                'material' => 'Acetat',
                'color' => 'Crvena / Bela',
                'gender' => 'kids',
                'price_from' => 1900,
                'price_to' => 5000,
                'description' => 'Dečiji dioptrijski okvir, uz originalnu futrolu.',
                'image' => 'am-102.webp',
            ],
        ];

        foreach ($okviri as $okvir) {
            $slika = file_get_contents(database_path('seeders/okviri/'.$okvir['image']));
            Storage::disk('public')->put('frames/'.$okvir['image'], $slika);

            Frame::updateOrCreate(
                ['model_code' => $okvir['model_code']],
                [
                    'category_id' => Category::where('name', $okvir['category'])->value('id'),
                    'brand_id' => Brand::where('name', $okvir['brand'])->value('id'),
                    'name' => $okvir['name'],
                    'shape' => $okvir['shape'],
                    'material' => $okvir['material'],
                    'color' => $okvir['color'],
                    'gender' => $okvir['gender'],
                    'price_from' => $okvir['price_from'],
                    'price_to' => $okvir['price_to'],
                    'description' => $okvir['description'],
                    'image_path' => 'frames/'.$okvir['image'],
                ]
            );
        }
    }
}
