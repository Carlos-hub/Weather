<?php

namespace Tests\Unit\Services\WeatherStack;

use App\Services\WeatherStack\Dto\CurrentWeather;
use App\Services\WeatherStack\Exceptions\InvalidApiPayloadException;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class CurrentWeatherTest extends TestCase
{
    #[Test]
    public function it_maps_a_successful_current_payload(): void
    {
        $payload = [
            'location' => [
                'name' => 'New York',
                'country' => 'United States of America',
                'region' => 'New York',
                'lat' => '40.714',
                'lon' => '-74.006',
            ],
            'current' => [
                'observation_time' => '12:14 PM',
                'temperature' => 13,
                'weather_descriptions' => ['Sunny'],
                'weather_icons' => ['https://example.com/icon.png'],
                'wind_speed' => 5,
                'wind_dir' => 'N',
                'pressure' => 1010,
                'humidity' => 90,
                'feelslike' => 12,
            ],
        ];

        $dto = CurrentWeather::fromApiPayload($payload);

        $this->assertSame('New York', $dto->locationName);
        $this->assertSame('United States of America', $dto->country);
        $this->assertSame('New York', $dto->region);
        $this->assertSame(40.714, $dto->latitude);
        $this->assertSame(-74.006, $dto->longitude);
        $this->assertSame(13, $dto->temperature);
        $this->assertSame('Sunny', $dto->weatherDescription);
        $this->assertSame(['https://example.com/icon.png'], $dto->weatherIcons);
        $this->assertSame(5, $dto->windSpeed);
        $this->assertSame('N', $dto->windDirection);
        $this->assertSame(1010, $dto->pressure);
        $this->assertSame(90, $dto->humidityPercent);
        $this->assertSame(12, $dto->feelsLike);
        $this->assertSame('12:14 PM', $dto->observationTime);
    }

    #[Test]
    public function it_throws_when_location_is_missing(): void
    {
        $this->expectException(InvalidApiPayloadException::class);

        CurrentWeather::fromApiPayload(['current' => []]);
    }

    #[Test]
    public function it_throws_when_current_is_missing(): void
    {
        $this->expectException(InvalidApiPayloadException::class);

        CurrentWeather::fromApiPayload(['location' => ['name' => 'X']]);
    }

    #[Test]
    public function it_wraps_a_string_weather_icons_value(): void
    {
        $payload = [
            'location' => [
                'name' => 'X',
                'country' => 'Y',
                'region' => 'Z',
                'lat' => '1',
                'lon' => '2',
            ],
            'current' => [
                'observation_time' => '12:00 PM',
                'temperature' => 20,
                'weather_descriptions' => ['Clear'],
                'weather_icons' => 'https://example.com/one.png',
                'wind_speed' => 0,
                'wind_dir' => 'N',
                'pressure' => 1000,
                'humidity' => 50,
                'feelslike' => 20,
            ],
        ];

        $dto = CurrentWeather::fromApiPayload($payload);

        $this->assertSame(['https://example.com/one.png'], $dto->weatherIcons);
    }

    #[Test]
    public function it_falls_back_to_singular_weather_icon(): void
    {
        $payload = [
            'location' => [
                'name' => 'X',
                'country' => 'Y',
                'region' => 'Z',
                'lat' => '1',
                'lon' => '2',
            ],
            'current' => [
                'observation_time' => '12:00 PM',
                'temperature' => 20,
                'weather_descriptions' => ['Clear'],
                'weather_icons' => [],
                'weather_icon' => 'https://example.com/fallback.png',
                'wind_speed' => 0,
                'wind_dir' => 'N',
                'pressure' => 1000,
                'humidity' => 50,
                'feelslike' => 20,
            ],
        ];

        $dto = CurrentWeather::fromApiPayload($payload);

        $this->assertSame(['https://example.com/fallback.png'], $dto->weatherIcons);
    }
}
