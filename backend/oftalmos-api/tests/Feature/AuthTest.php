<?php

namespace Tests\Feature;

use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private array $podaci = [
        'first_name' => 'Pera',
        'last_name' => 'Peric',
        'email' => 'pera@example.com',
        'phone' => '060000000',
        'password' => 'lozinka123',
        'privacy_accepted' => true,
    ];

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    public function test_pacijent_moze_da_se_registruje(): void
    {
        $response = $this->postJson('/api/register', $this->podaci);

        $response->assertStatus(201);
        $response->assertJsonPath('user.role.name', 'PATIENT');
    }

    public function test_registracija_bez_saglasnosti_ne_prolazi(): void
    {
        $this->podaci['privacy_accepted'] = false;

        $this->postJson('/api/register', $this->podaci)->assertStatus(422);
    }

    public function test_pacijent_ne_vidi_korisnike(): void
    {
        $token = $this->postJson('/api/register', $this->podaci)->json('token');

        $this->withToken($token)->getJson('/api/users')->assertStatus(403);
    }
}
