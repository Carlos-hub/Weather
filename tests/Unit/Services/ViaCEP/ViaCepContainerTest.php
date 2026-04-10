<?php

namespace Tests\Unit\Services\ViaCEP;

use App\Services\ViaCEP\Contracts\HttpTransportInterface;
use App\Services\ViaCEP\Contracts\ViaCepClientInterface;
use App\Services\ViaCEP\ViaCepContainer;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class ViaCepContainerTest extends TestCase
{
    #[Test]
    public function client_is_lazy_singleton_with_custom_transport(): void
    {
        $transport = new class implements HttpTransportInterface {
            public function get(string $path, array $query): array
            {
                return [
                    'cep' => '20040-020',
                    'logradouro' => 'Rua',
                    'complemento' => '',
                    'unidade' => '',
                    'bairro' => 'Centro',
                    'localidade' => 'Rio de Janeiro',
                    'uf' => 'RJ',
                    'estado' => 'Rio de Janeiro',
                    'regiao' => 'Sudeste',
                    'ibge' => '3304557',
                    'gia' => '',
                    'ddd' => '21',
                    'siafi' => '6001',
                ];
            }
        };

        $container = ViaCepContainer::fromValues('https://viacep.com.br', $transport);

        $a = $container->client();
        $b = $container->client();

        $this->assertInstanceOf(ViaCepClientInterface::class, $a);
        $this->assertSame($a, $b);
        $this->assertSame('Centro', $a->lookup('20040020')->bairro);
    }

    #[Test]
    public function from_config_array_reads_base_uri(): void
    {
        $transport = new class implements HttpTransportInterface {
            public function get(string $path, array $query): array
            {
                return [
                    'cep' => '80010-000',
                    'logradouro' => 'x',
                    'complemento' => '',
                    'unidade' => '',
                    'bairro' => 'y',
                    'localidade' => 'Curitiba',
                    'uf' => 'PR',
                    'estado' => 'Paraná',
                    'regiao' => 'Sul',
                    'ibge' => '4106902',
                    'gia' => '',
                    'ddd' => '41',
                    'siafi' => '7535',
                ];
            }
        };

        $container = ViaCepContainer::fromConfigArray(['base_uri' => 'https://example.test'], $transport);

        $this->assertSame('Curitiba', $container->client()->lookup('80010000')->localidade);
    }
}
