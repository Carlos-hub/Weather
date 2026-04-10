<?php

namespace App\Services\WeatherStack\Http;

use App\Facades\ClientHttp;
use App\Services\WeatherStack\Contracts\HttpTransportInterface;
use App\Services\WeatherStack\Exceptions\WeatherStackException;
use JsonException;
use Throwable;

/**
 * HTTP transport backed exclusively by the {@see ClientHttp} facade (container-bound Guzzle client).
 */
final class ClientHttpTransport implements HttpTransportInterface
{
    public function __construct(private readonly string $baseUri) {}

    public function get(string $path, array $query): array
    {
        $url = rtrim($this->baseUri, '/').'/'.ltrim($path, '/');

        try {
            $response = ClientHttp::request('GET', $url, [
                'query' => $query,
                'timeout' => 15,
            ]);
        } catch (Throwable $e) {
            throw new WeatherStackException('HTTP request to WeatherStack failed.', 0, $e);
        }

        $body = (string) $response->getBody();

        try {
            $data = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException $e) {
            throw new WeatherStackException('Invalid JSON in WeatherStack response.', 0, $e);
        }

        if (! is_array($data)) {
            throw new WeatherStackException('WeatherStack response root must be a JSON object.');
        }

        return $data;
    }
}
