<?php

namespace App\Services\ViaCEP\Http;

use App\Facades\ClientHttp;
use App\Services\ViaCEP\Contracts\HttpTransportInterface;
use App\Services\ViaCEP\Exceptions\ViaCepException;
use JsonException;
use Throwable;

/**
 * HTTP transport for ViaCEP using the {@see ClientHttp} facade only.
 */
final class ClientHttpTransport implements HttpTransportInterface
{
    public function __construct(private readonly string $baseUri) {}

    public function get(string $path, array $query): array
    {
        $url = rtrim($this->baseUri, '/').'/'.ltrim($path, '/');

        $options = ['timeout' => 15];
        if ($query !== []) {
            $options['query'] = $query;
        }

        try {
            $response = ClientHttp::request('GET', $url, $options);
        } catch (Throwable $e) {
            throw new ViaCepException('HTTP request to ViaCEP failed.', 0, $e);
        }

        $body = (string) $response->getBody();

        try {
            $data = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException $e) {
            throw new ViaCepException('Invalid JSON in ViaCEP response.', 0, $e);
        }

        if (! is_array($data)) {
            throw new ViaCepException('ViaCEP response root must be a JSON object.');
        }

        return $data;
    }
}
