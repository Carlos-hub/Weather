<?php

namespace App\Services\WeatherStack;

use App\Services\WeatherStack\Client\WeatherStackClient;
use App\Services\WeatherStack\Contracts\HttpTransportInterface;
use App\Services\WeatherStack\Contracts\WeatherStackClientInterface;
use App\Services\WeatherStack\Http\ClientHttpTransport;
use InvalidArgumentException;

/**
 * Application entry point: wires access key, base URL, Guzzle transport, and {@see WeatherStackClientInterface}.
 */
final class WeatherStackContainer
{
    private ?WeatherStackClientInterface $client = null;

    private function __construct(
        private readonly string $accessKey,
        private readonly string $baseUri,
        private readonly ?HttpTransportInterface $transport,
    ) {}

    public static function fromValues(
        string $accessKey,
        string $baseUri = 'https://api.weatherstack.com',
        ?HttpTransportInterface $transport = null,
    ): self {
        self::assertNonEmptyAccessKey($accessKey);

        return new self($accessKey, $baseUri, $transport);
    }

    /**
     * @param  array{access_key?: string, base_uri?: string}  $config
     */
    public static function fromConfigArray(array $config, ?HttpTransportInterface $transport = null): self
    {
        $accessKey = (string) ($config['access_key'] ?? '');
        self::assertNonEmptyAccessKey($accessKey);
        $baseUri = (string) ($config['base_uri'] ?? 'https://api.weatherstack.com');

        return new self($accessKey, $baseUri, $transport);
    }

    public function accessKey(): string
    {
        return $this->accessKey;
    }

    public function client(): WeatherStackClientInterface
    {
        return $this->client ??= new WeatherStackClient(
            $this->accessKey,
            $this->transport ?? new ClientHttpTransport(self::normalizeBaseUri($this->baseUri)),
        );
    }

    private static function assertNonEmptyAccessKey(string $accessKey): void
    {
        if (trim($accessKey) === '') {
            throw new InvalidArgumentException('WeatherStack access_key is required.');
        }
    }

    private static function normalizeBaseUri(string $uri): string
    {
        return rtrim($uri, '/').'/';
    }
}
