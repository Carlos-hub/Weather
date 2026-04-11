<?php

namespace App\Services\WeatherStack\Dto;

use App\Services\WeatherStack\Exceptions\InvalidApiPayloadException;

final readonly class CurrentWeather
{
    /**
     * @param  list<string>  $weatherIcons
     */
    public function __construct(
        public string $locationName,
        public string $country,
        public string $region,
        public float $latitude,
        public float $longitude,
        public string $observationTime,
        public int $temperature,
        public string $weatherDescription,
        public array $weatherIcons,
        public int $windSpeed,
        public string $windDirection,
        public int $pressure,
        public int $humidityPercent,
        public int $feelsLike,
    ) {}

    /**
     * @param  array<string, mixed>  $payload
     */
    public static function fromApiPayload(array $payload): self
    {
        if (! isset($payload['location']) || ! is_array($payload['location'])) {
            throw new InvalidApiPayloadException('Missing "location" object in WeatherStack response.');
        }

        if (! isset($payload['current']) || ! is_array($payload['current'])) {
            throw new InvalidApiPayloadException('Missing "current" object in WeatherStack response.');
        }

        $location = $payload['location'];
        $current = $payload['current'];

        $descriptions = $current['weather_descriptions'] ?? [];
        if (! is_array($descriptions)) {
            $descriptions = [];
        }
        $firstDescription = isset($descriptions[0]) && is_string($descriptions[0]) ? $descriptions[0] : '';

        $icons = self::normalizeWeatherIcons($current);

        return new self(
            locationName: self::string($location, 'name'),
            country: self::string($location, 'country'),
            region: self::string($location, 'region'),
            latitude: self::floatCoordinate($location, 'lat'),
            longitude: self::floatCoordinate($location, 'lon'),
            observationTime: self::string($current, 'observation_time'),
            temperature: self::intField($current, 'temperature'),
            weatherDescription: $firstDescription,
            weatherIcons: $icons,
            windSpeed: self::intField($current, 'wind_speed'),
            windDirection: self::string($current, 'wind_dir'),
            pressure: self::intField($current, 'pressure'),
            humidityPercent: self::intField($current, 'humidity'),
            feelsLike: self::intField($current, 'feelslike'),
        );
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private static function string(array $row, string $key): string
    {
        $value = $row[$key] ?? '';

        return is_string($value) || is_numeric($value) ? (string) $value : '';
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private static function floatCoordinate(array $row, string $key): float
    {
        $value = $row[$key] ?? null;
        if (is_numeric($value)) {
            return (float) $value;
        }

        throw new InvalidApiPayloadException(sprintf('Missing or invalid coordinate "%s".', $key));
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private static function intField(array $row, string $key): int
    {
        $value = $row[$key] ?? null;
        if (is_numeric($value)) {
            return (int) round((float) $value);
        }

        return 0;
    }

    /**
     * @param  array<string, mixed>  $current
     * @return list<string>
     */
    private static function normalizeWeatherIcons(array $current): array
    {
        $raw = $current['weather_icons'] ?? null;

        if (is_string($raw)) {
            $raw = trim($raw);

            return $raw === '' ? [] : [$raw];
        }

        $urls = [];
        if (is_array($raw)) {
            foreach ($raw as $item) {
                if (is_string($item) && $item !== '') {
                    $urls[] = $item;
                }
            }
        }

        if ($urls !== []) {
            return array_values($urls);
        }

        $single = $current['weather_icon'] ?? null;
        if (is_string($single)) {
            $single = trim($single);
            if ($single !== '') {
                return [$single];
            }
        }

        return [];
    }
}
