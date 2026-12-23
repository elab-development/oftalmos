<?php

namespace Tests\Feature;

use App\Mail\NewsletterMail;
use App\Models\Frame;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class KatalogTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->seed(DatabaseSeeder::class);
    }

    private function korisnik(string $uloga): User
    {
        return User::create([
            'first_name' => 'Pera',
            'last_name' => 'Peric',
            'email' => strtolower($uloga).'@primer.test',
            'phone' => '060000000',
            'password' => 'lozinka123',
            'role_id' => Role::where('name', $uloga)->value('id'),
        ]);
    }

    public function test_narucivanje_preko_sajta_nije_moguce(): void
    {
        $this->actingAs($this->korisnik('PATIENT'))->postJson('/api/orders')->assertStatus(405);
    }

    public function test_recenzija_menja_prosecnu_ocenu(): void
    {
        $okvir = Frame::where('model_code', 'AL-204')->first();

        $this->actingAs($this->korisnik('PATIENT'))->postJson("/api/frames/{$okvir->id}/reviews", [
            'rating' => 4,
            'comment' => 'Lep okvir.',
        ])->assertStatus(201);

        $this->assertEquals(4, $this->getJson('/api/frames')->json('0.reviews_avg_rating'));
    }

    public function test_newsletter_se_salje_samo_izabranoj_grupi(): void
    {
        Mail::fake();
        foreach (['mladi', 'stariji'] as $grupa) {
            $this->postJson('/api/newsletter', [
                'email' => $grupa.'@primer.test',
                'audience' => $grupa,
                'privacy_accepted' => true,
            ])->assertStatus(201);
        }

        $this->actingAs($this->korisnik('ADMIN'))->postJson('/api/newsletter/send', [
            'audience' => 'mladi',
            'subject' => 'Novi okviri',
            'text' => 'Pogledajte katalog.',
        ])->assertStatus(200);

        Mail::assertSent(NewsletterMail::class, 1);
        Mail::assertSent(NewsletterMail::class, fn ($mail) => $mail->hasTo('mladi@primer.test'));
    }

    public function test_okvir_moze_imati_samo_ponudjene_cenovne_kategorije(): void
    {
        $admin = $this->korisnik('ADMIN');
        $okvir = Frame::where('model_code', 'AL-204')->first();
        $podaci = $okvir->only(['category_id', 'brand_id', 'name', 'shape', 'material', 'color', 'gender']);

        foreach ([[1900, 5000], [5000, 7500], [7500, 15000]] as [$od, $do]) {
            $cene = ['model_code' => 'NOVI-'.$od, 'price_from' => $od, 'price_to' => $do];
            $this->actingAs($admin)->postJson('/api/frames', $podaci + $cene)->assertStatus(201);
        }

        foreach ([[2000, 3000], [1900, 15000], [5000, 5000]] as [$od, $do]) {
            $cene = ['model_code' => 'AL-204', 'price_from' => $od, 'price_to' => $do];
            $this->actingAs($admin)->putJson("/api/frames/{$okvir->id}", $podaci + $cene)->assertStatus(422);
            $cene['model_code'] = 'LOS';
            $this->actingAs($admin)->postJson('/api/frames', $podaci + $cene)->assertStatus(422);
        }
    }
}
