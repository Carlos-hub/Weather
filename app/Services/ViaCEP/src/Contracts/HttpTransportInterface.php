<?php

namespace App\Services\ViaCEP\Contracts;

interface HttpTransportInterface
{
    /**
     * @param  array<string, string|int|float|bool>  $query
     * @return array<string, mixed>
     */
    public function get(string $path, array $query): array;
}
