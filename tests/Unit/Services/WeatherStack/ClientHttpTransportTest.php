<?php

namespace Tests\Unit\Services\WeatherStack;

use App\Facades\ClientHttp;
use App\Services\WeatherStack\Http\ClientHttpTransport;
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
    public function get_requests_absolute_url_with_query_and_returns_decoded_json(): void
    {
        $stream = Mockery::mock(StreamInterface::class);
        $stream->shouldReceive('__toString')->andReturn('{"a":1,"nested":{"b":"ok"}}');

        $response = Mockery::mock(ResponseInterface::class);
        $response->shouldReceive('getBody')->andReturn($stream);

        ClientHttp::shouldReceive('request')
            ->once()
            ->withArgs(function (string $method, string $uri, array $options): bool {
                return $method === 'GET'
                    && $uri === 'https://api.weatherstack.com/current'
                    && ($options['query']['access_key'] ?? null) === 'x'
                    && ($options['query']['query'] ?? null) === 'Berlin';
            })
            ->andReturn($response);

        $transport = new ClientHttpTransport('https://api.weatherstack.com');

        $data = $transport->get('current', ['access_key' => 'x', 'query' => 'Berlin']);

        $this->assertSame(1, $data['a']);
        $this->assertSame('ok', $data['nested']['b']);
    }
}
