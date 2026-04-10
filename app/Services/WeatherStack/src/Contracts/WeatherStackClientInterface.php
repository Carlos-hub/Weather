<?php

namespace App\Services\WeatherStack\Contracts;

use App\Services\WeatherStack\Dto\CurrentWeather;

interface WeatherStackClientInterface
{
    /**
     * Real-time weather for a location (WeatherStack "current" endpoint).
     *
     * @param  non-empty-string  $query  City name, coordinates, etc.
     */
    public function current(
        string $query,
        ?string $units = null,
        ?string $language = null,
    ): CurrentWeather;
}
