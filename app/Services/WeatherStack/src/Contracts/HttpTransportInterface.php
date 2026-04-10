<?php

namespace App\Services\WeatherStack\Contracts;

interface HttpTransportInterface
{
    /**
     * Performs an HTTP GET for the given API path (e.g. "current") and returns the decoded JSON body.
     *
     * @param  array<string, string|int|float|bool>  $query
     * @return array<string, mixed>
     */
    public function get(string $path, array $query): array;
}
