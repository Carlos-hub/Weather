<?php

namespace App\Facades;

use GuzzleHttp\Client;
use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Support\Facades\Facade;
use Psr\Http\Message\RequestInterface;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\UriInterface;

/**
 * @method static ResponseInterface get(string|UriInterface $uri, array $options = [])
 * @method static ResponseInterface head(string|UriInterface $uri, array $options = [])
 * @method static ResponseInterface put(string|UriInterface $uri, array $options = [])
 * @method static ResponseInterface post(string|UriInterface $uri, array $options = [])
 * @method static ResponseInterface patch(string|UriInterface $uri, array $options = [])
 * @method static ResponseInterface delete(string|UriInterface $uri, array $options = [])
 * @method static ResponseInterface request(string $method, string|UriInterface $uri = '', array $options = [])
 * @method static PromiseInterface|ResponseInterface send(RequestInterface $request, array $options = [])
 * @method static mixed getConfig(?string $option = null)
 *
 * @see \GuzzleHttp\Client
 */
class ClientHttp extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return Client::class;
    }
}
