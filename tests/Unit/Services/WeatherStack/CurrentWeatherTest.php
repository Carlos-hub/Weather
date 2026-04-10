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
}
