<?php

namespace App\Services\WeatherStack\Http;

use App\Facades\ClientHttp;
use App\Services\WeatherStack\Contracts\HttpTransportInterface;
use App\Services\WeatherStack\Exceptions\WeatherStackException;
use JsonException;
use Psr\Http\Message\ResponseInterface;
use Throwable;

/**
 * HTTP transport backed exclusively by the {@see ClientHttp} facade (container-bound Guzzle client).
 */
final class ClientHttpTransport implements HttpTransportInterface
{
    public function __construct(private readonly string $baseUri) {}

    public function get(string $path, array $query): array
    {
        $url = $this->buildUrl($path);
        $data = $this->fetchJson($url, $query);

        if (
            $this->isHttpsOrPlanRestrictionForFreeTier($data)
            && str_starts_with(strtolower($url), 'https://api.weatherstack.com')
        ) {
            $fallbackUrl = 'http://'.substr($url, strlen('https://'));

            return $this->fetchJson($fallbackUrl, $query);
        }

        return $data;
    }

    private function buildUrl(string $path): string
    {
        return rtrim($this->baseUri, '/').'/'.ltrim($path, '/');
    }

    /**
     * @return array<string, mixed>
     */
    private function fetchJson(string $url, array $query): array
    {
        try {
            $response = ClientHttp::request('GET', $url, [
                'query' => $query,
                'timeout' => 15,
                /** A API devolve erros de negócio (ex.: 605) com corpo JSON e HTTP 4xx. */
                'http_errors' => false,
            ]);
        } catch (Throwable $e) {
            throw new WeatherStackException('HTTP request to WeatherStack failed.', 0, $e);
        }

        return $this->decodeJsonBody($response);
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJsonBody(ResponseInterface $response): array
    {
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

    /**
     * @param  array<string, mixed>  $data
     */
    private function isHttpsOrPlanRestrictionForFreeTier(array $data): bool
    {
        if (! array_key_exists('success', $data) || $data['success'] !== false) {
            return false;
        }

        $error = $data['error'] ?? [];
        if (! is_array($error)) {
            return false;
        }

        $code = (int) ($error['code'] ?? 0);
        $type = strtolower((string) ($error['type'] ?? ''));
        $info = strtolower((string) ($error['info'] ?? ''));

        if ($code === 105 && $type === 'https_access_restricted') {
            return true;
        }

        if ($code === 403 && $type === 'forbidden') {
            return true;
        }

        return str_contains($info, 'access restricted')
            && str_contains($info, 'subscription plan');
    }
}
