<?php

namespace Tests\Unit\Services\ViaCEP;

use App\Services\ViaCEP\Client\ViaCepClient;
use App\Services\ViaCEP\Contracts\HttpTransportInterface;
use App\Services\ViaCEP\Dto\CepAddress;
use App\Services\ViaCEP\Exceptions\CepNotFoundException;
use App\Services\ViaCEP\Exceptions\InvalidCepFormatException;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class ViaCepClientTest extends TestCase
{
    #[Test]
    public function lookup_calls_transport_with_normalized_path(): void
    {
        $captured = ['path' => null];

        $transport = new class($captured) implements HttpTransportInterface {
            public function __construct(private array &$captured) {}

            public function get(string $path, array $query): array
            {
                $this->captured['path'] = $path;

                return [
                    'cep' => '01310-100',
                    'logradouro' => 'Avenida Paulista',
                    'complemento' => '',
                    'unidade' => '',
                    'bairro' => 'Bela Vista',
                    'localidade' => 'São Paulo',
                    'uf' => 'SP',
                    'estado' => 'São Paulo',
                    'regiao' => 'Sudeste',
                    'ibge' => '3550308',
                    'gia' => '1004',
                    'ddd' => '11',
                    'siafi' => '7107',
                ];
            }
        };

        $client = new ViaCepClient($transport);
        $address = $client->lookup('01310-100');

        $this->assertSame('ws/01310100/json/', $captured['path']);
        $this->assertInstanceOf(CepAddress::class, $address);
        $this->assertSame('Avenida Paulista', $address->logradouro);
    }

    #[Test]
    public function lookup_throws_when_via_cep_returns_erro_true(): void
    {
        $transport = new class implements HttpTransportInterface {
            public function get(string $path, array $query): array
            {
                return ['erro' => true];
            }
        };

        $client = new ViaCepClient($transport);

        $this->expectException(CepNotFoundException::class);

        $client->lookup('99999999');
    }

    #[Test]
    public function lookup_does_not_call_transport_when_cep_format_is_invalid(): void
    {
        $ctx = ['called' => false];

        $transport = new class($ctx) implements HttpTransportInterface {
            public function __construct(private array &$ctx) {}

            public function get(string $path, array $query): array
            {
                $this->ctx['called'] = true;

                return [];
            }
        };

        $client = new ViaCepClient($transport);

        try {
            $client->lookup('950100100');
        } catch (InvalidCepFormatException) {
            // expected
        }

        $this->assertFalse($ctx['called']);
    }
}
