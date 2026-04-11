<?php

namespace Tests\Feature;

use App\Models\ServiceLookup;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoreServiceLookupTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_stores_via_cep_payload(): void
    {
        $response = $this->postJson('/servicos/consultas', [
            'type' => 'viacep',
            'input' => '01001000',
            'payload' => [
                'cep' => '01001-000',
                'logradouro' => 'Praça da Sé',
                'complemento' => '',
                'unidade' => '',
                'bairro' => 'Sé',
                'localidade' => 'São Paulo',
                'uf' => 'SP',
                'estado' => 'São Paulo',
                'regiao' => 'Sudeste',
                'ibge' => '3550308',
                'gia' => '1004',
                'ddd' => '11',
                'siafi' => '7107',
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('message', 'Consulta guardada.');

        $this->assertDatabaseHas('service_lookups', [
            'type' => 'viacep',
            'input_summary' => '01001000',
            'user_id' => null,
        ]);

        $this->assertSame('01001-000', ServiceLookup::first()->response['cep']);
    }

    public function test_it_stores_weather_payload(): void
    {
        $response = $this->postJson('/servicos/consultas', [
            'type' => 'weatherstack',
            'input' => 'Lisbon',
            'payload' => [
                'location_name' => 'Lisbon',
                'country' => 'Portugal',
                'region' => 'Lisboa',
                'latitude' => 38.7,
                'longitude' => -9.1,
                'observation_time' => '12:00 PM',
                'temperature' => 22,
                'weather_description' => 'Sunny',
                'weather_icons' => [],
                'wind_speed' => 10,
                'wind_direction' => 'N',
                'pressure' => 1013,
                'humidity_percent' => 50,
                'feels_like' => 22,
            ],
        ]);

        $response->assertCreated();

        $this->assertDatabaseHas('service_lookups', [
            'type' => 'weatherstack',
            'input_summary' => 'Lisbon',
            'user_id' => null,
        ]);
    }

    public function test_it_rejects_invalid_via_cep_payload(): void
    {
        $response = $this->postJson('/servicos/consultas', [
            'type' => 'viacep',
            'input' => 'x',
            'payload' => ['logradouro' => 'x'],
        ]);

        $response->assertUnprocessable();
    }
}
