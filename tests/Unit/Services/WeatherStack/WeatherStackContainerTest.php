<?php

namespace Tests\Unit\Services\WeatherStack;

use App\Services\WeatherStack\Contracts\HttpTransportInterface;
use App\Services\WeatherStack\Contracts\WeatherStackClientInterface;
use App\Services\WeatherStack\WeatherStackContainer;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class WeatherStackContainerTest extends TestCase
{
    #[Test]
    public function from_config_builds_container_with_lazy_client(): void
    {
        $transport = new class implements HttpTransportInterface
        {
            public function get(string $path, array $query): array
            {
                return [
                    'location' => [
                        'name' => 'Tokyo',
                        'country' => 'Japan',
                        'region' => 'Tokyo',
                        'lat' => '35.689',
                        'lon' => '139.692',
                    ],
                    'current' => [
                        'observation_time' => '08:00 AM',
                        'temperature' => 22,
                        'weather_descriptions' => ['Partly cloudy'],
                        'weather_icons' => [],
                        'wind_speed' => 15,
                        'wind_dir' => 'SE',
                        'pressure' => 1005,
                        'humidity' => 55,
                        'feelslike' => 22,
                    ],
                ];
            }
        };

        $container = WeatherStackContainer::fromValues(
            accessKey: 'test-key',
            baseUri: 'https://api.weatherstack.com',
            transport: $transport,
        );

        $client = $container->client();
        $this->assertInstanceOf(WeatherStackClientInterface::class, $client);

        $weather = $client->current('Tokyo');
        $this->assertSame('Tokyo', $weather->locationName);

        $same = $container->client();
        $this->assertSame($client, $same);
    }

    #[Test]
    public function from_laravel_config_array_uses_keys(): void
    {
        $transport = new class implements HttpTransportInterface
        {
            public function get(string $path, array $query): array
            {
                return [
                    'location' => [
                        'name' => 'A',
                        'country' => 'B',
                        'region' => 'C',
                        'lat' => '1',
                        'lon' => '2',
                    ],
                    'current' => [
                        'observation_time' => 'x',
                        'temperature' => 1,
                        'weather_descriptions' => ['d'],
                        'weather_icons' => [],
                        'wind_speed' => 0,
                        'wind_dir' => 'N',
                        'pressure' => 0,
                        'humidity' => 0,
                        'feelslike' => 0,
                    ],
                ];
            }
        };

        $container = WeatherStackContainer::fromConfigArray([
            'access_key' => 'cfg-key',
            'base_uri' => 'https://example.test',
        ], $transport);

        $this->assertSame('cfg-key', $container->accessKey());
        $container->client()->current('q');
    }
}
