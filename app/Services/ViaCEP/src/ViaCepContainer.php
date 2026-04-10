<?php

namespace App\Services\ViaCEP;

use App\Services\ViaCEP\Client\ViaCepClient;
use App\Services\ViaCEP\Contracts\HttpTransportInterface;
use App\Services\ViaCEP\Contracts\ViaCepClientInterface;
use App\Services\ViaCEP\Http\ClientHttpTransport;

/**
 * Entry point for ViaCEP: composes {@see ClientHttpTransport} and {@see ViaCepClient}.
 *
 * @see https://viacep.com.br/
 */
final class ViaCepContainer
{
    private ?ViaCepClientInterface $client = null;

    private function __construct(
        private readonly string $baseUri,
        private readonly ?HttpTransportInterface $transport,
    ) {}

    public static function fromValues(
        string $baseUri = 'https://viacep.com.br',
        ?HttpTransportInterface $transport = null,
    ): self {
        return new self($baseUri, $transport);
    }

    /**
     * @param  array{base_uri?: string}  $config
     */
    public static function fromConfigArray(array $config, ?HttpTransportInterface $transport = null): self
    {
        $baseUri = (string) ($config['base_uri'] ?? 'https://viacep.com.br');

        return new self($baseUri, $transport);
    }

    public function client(): ViaCepClientInterface
    {
        return $this->client ??= new ViaCepClient(
            $this->transport ?? new ClientHttpTransport(self::normalizeBaseUri($this->baseUri)),
        );
    }

    private static function normalizeBaseUri(string $uri): string
    {
        return rtrim($uri, '/').'/';
    }
}
