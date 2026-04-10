<?php

namespace Tests\Unit\Services\ViaCEP;

use App\Facades\ClientHttp;
use App\Services\ViaCEP\Http\ClientHttpTransport;
use Mockery;
use PHPUnit\Framework\Attributes\Test;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\StreamInterface;
use Tests\TestCase;

final class ClientHttpTransportTest extends TestCase
{
    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    #[Test]
    public function get_builds_absolute_url_without_query_when_empty(): void
    {
        $stream = Mockery::mock(StreamInterface::class);
        $stream->shouldReceive('__toString')->andReturn('{"cep":"01001-000","ibge":"1"}');

        $response = Mockery::mock(ResponseInterface::class);
        $response->shouldReceive('getBody')->andReturn($stream);

        ClientHttp::shouldReceive('request')
            ->once()
            ->withArgs(function (string $method, string $uri, array $options): bool {
                return $method === 'GET'
                    && $uri === 'https://viacep.com.br/ws/01001000/json/'
                    && isset($options['timeout'])
                    && ! array_key_exists('query', $options);
            })
            ->andReturn($response);

        $transport = new ClientHttpTransport('https://viacep.com.br/');

        $data = $transport->get('ws/01001000/json/', []);

        $this->assertSame('01001-000', $data['cep']);
    }
}
