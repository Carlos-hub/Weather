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

    #[Test]
    public function get_retries_over_http_when_https_returns_subscription_access_restricted(): void
    {
        $errorJson = json_encode([
            'success' => false,
            'error' => [
                'code' => 403,
                'type' => 'forbidden',
                'info' => 'Access Restricted - Your current Subscription Plan does not support this API Function.',
            ],
        ], JSON_THROW_ON_ERROR);

        $okJson = json_encode(['ok' => true], JSON_THROW_ON_ERROR);

        $streamErr = Mockery::mock(StreamInterface::class);
        $streamErr->shouldReceive('__toString')->andReturn($errorJson);
        $responseErr = Mockery::mock(ResponseInterface::class);
        $responseErr->shouldReceive('getBody')->andReturn($streamErr);

        $streamOk = Mockery::mock(StreamInterface::class);
        $streamOk->shouldReceive('__toString')->andReturn($okJson);
        $responseOk = Mockery::mock(ResponseInterface::class);
        $responseOk->shouldReceive('getBody')->andReturn($streamOk);

        ClientHttp::shouldReceive('request')
            ->once()
            ->with(
                'GET',
                'https://api.weatherstack.com/current',
                Mockery::on(static fn (array $o): bool => ($o['query']['q'] ?? null) === 'x'),
            )
            ->andReturn($responseErr);

        ClientHttp::shouldReceive('request')
            ->once()
            ->with(
                'GET',
                'http://api.weatherstack.com/current',
                Mockery::on(static fn (array $o): bool => ($o['query']['q'] ?? null) === 'x'),
            )
            ->andReturn($responseOk);

        $transport = new ClientHttpTransport('https://api.weatherstack.com');

        $data = $transport->get('current', ['q' => 'x']);

        $this->assertTrue($data['ok']);
    }
}
