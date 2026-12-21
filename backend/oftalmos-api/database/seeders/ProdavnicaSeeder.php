<?php

namespace Database\Seeders;

use App\Models\Accessory;
use App\Models\Frame;
use App\Models\Order;
use Illuminate\Database\Seeder;

class ProdavnicaSeeder extends Seeder
{
    public function run(): void
    {
        $dodaci = [
            'Tvrda futrola za naočare' => 1200,
            'Sprej i krpica za čišćenje' => 950,
            'Traka za naočare' => 600,
        ];

        foreach ($dodaci as $naziv => $cena) {
            Accessory::updateOrCreate(['name' => $naziv], ['price' => $cena]);
        }

        Accessory::updateOrCreate(['name' => 'Antirefleks zaštita stakala'], ['price' => 3500, 'is_upgrade' => true]);

        if (Order::count() > 0) {
            return;
        }

        $okviri = Frame::orderBy('id')->get();
        $futrola = Accessory::where('name', 'Tvrda futrola za naočare')->first();
        $kanali = ['instagram', 'google', 'recommendation', 'instagram', 'other'];
        $placanja = ['cash', 'card', 'delivery'];
        $statusi = ['completed', 'completed', 'completed', 'pending', 'completed', 'cancelled'];

        for ($i = 1; $i <= 24; $i++) {
            $okvir = $okviri[($i * $i) % $okviri->count()];
            $placanje = $placanja[$i % 3];
            $saFutrolom = $i % 2 === 0;
            $saKuponom = $i % 4 === 0;

            $ukupno = $okvir->price_from + ($saFutrolom ? $futrola->price : 0);
            $popust = $saKuponom ? $ukupno * 0.1 : 0;

            $porudzbina = new Order([
                'contact_name' => 'Test kupac '.$i,
                'contact_phone' => '0600000000',
                'address' => $placanje === 'delivery' ? 'Test adresa '.$i.', Paraćin' : null,
                'payment_method' => $placanje,
                'channel' => $kanali[$i % 5],
                'coupon_code' => $saKuponom ? 'OFTALMOS10' : null,
                'discount' => $popust,
                'total' => $ukupno - $popust,
                'status' => $statusi[$i % 6],
            ]);
            $porudzbina->created_at = now()->subDays(50 - $i * 2);
            $porudzbina->save();

            $porudzbina->items()->create([
                'frame_id' => $okvir->id,
                'name' => $okvir->name,
                'price' => $okvir->price_from,
                'quantity' => 1,
            ]);

            if ($saFutrolom) {
                $porudzbina->items()->create([
                    'accessory_id' => $futrola->id,
                    'name' => $futrola->name,
                    'price' => $futrola->price,
                    'quantity' => 1,
                ]);
            }
        }
    }
}
