<?php

namespace Tests\Unit\Services\WeatherStack;

use App\Services\WeatherStack\Client\WeatherStackClient;
use App\Services\WeatherStack\Contracts\HttpTransportInterface;
use App\Services\WeatherStack\Dto\CurrentWeather;
use App\Services\WeatherStack\Exceptions\ApiErrorException;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class WeatherStackClientTest extends TestCase
{
    #[Test]
    public function current_merges_access_key_and_query_into_transport(): void
    {
        $captured = ['path' => null, 'query' => null];

        $transport = new class($captured) implements HttpTransportInterface
        {
            public function __construct(private array &$captured) {}

            public function get(string $path, array $query): array
            {
                $this->captured['path'] = $path;
                $this->captured['query'] = $query;

                return [
                    'location' => [
                        'name' => 'Lisbon',
                        'country' => 'Portugal',
                        'region' => 'Lisboa',
                        'lat' => '38.717',
                        'lon' => '-9.133',
                    ],
                    'current' => [
                        'observation_time' => '10:00 AM',
                        'temperature' => 20,
                        'weather_descriptions' => ['Clear'],
                        'weather_icons' => [],
                        'wind_speed' => 10,
                        'wind_dir' => 'W',
                        'pressure' => 1020,
                        'humidity' => 60,
                        'feelslike' => 20,
                    ],
                ];
            }
        };

        $client = new WeatherStackClient('secret-key', $transport);

        $result = $client->current('Lisbon', units: 'm');

        $this->assertSame('current', $captured['path']);
        $this->assertSame([
            'access_key' => 'secret-key',
            'query' => 'Lisbon',
            'units' => 'm',
        ], $captured['query']);
        $this->assertInstanceOf(CurrentWeather::class, $result);
        $this->assertSame('Lisbon', $result->locationName);
    }

    #[Test]
    public function current_omits_null_optional_parameters(): void
    {
        $captured = ['query' => null];

        $transport = new class($captured) implements HttpTransportInterface
        {
            public function __construct(private array &$captured) {}

            public function get(string $path, array $query): array
            {
                $this->captured['query'] = $query;

                return [
                    'location' => [
                        'name' => 'X',
                        'country' => 'Y',
                        'region' => 'Z',
                        'lat' => '0',
                        'lon' => '0',
                    ],
                    'current' => [
                        'observation_time' => '',
                        'temperature' => 0,
                        'weather_descriptions' => [''],
                        'weather_icons' => [],
                        'wind_speed' => 0,
                        'wind_dir' => '',
                        'pressure' => 0,
                        'humidity' => 0,
                        'feelslike' => 0,
                    ],
                ];
            }
        };

        $client = new WeatherStackClient('k', $transport);
        $client->current('Paris');

        $this->assertSame(['access_key' => 'k', 'query' => 'Paris'], $captured['query']);
    }

    #[Test]
    public function current_throws_api_error_when_success_is_false(): void
    {
        $transport = new class implements HttpTransportInterface
        {
            public function get(string $path, array $query): array
            {
                return [
                    'success' => false,
                    'error' => [
                        'code' => 101,
                        'type' => 'invalid_access_key',
                        'info' => 'Invalid API key.',
                    ],
                ];
            }
        };

        $client = new WeatherStackClient('bad', $transport);

        try {
            $client->current('NYC');
            $this->fail('Expected ApiErrorException to be thrown.');
        } catch (ApiErrorException $e) {
            $this->assertSame('Invalid API key.', $e->getMessage());
            $this->assertSame(101, $e->errorCode);
            $this->assertSame('invalid_access_key', $e->errorType);
        }
    }

    #[Test]
    public function current_retries_without_language_after_invalid_language_error(): void
    {
        $state = ['calls' => 0, 'queries' => []];

        $transport = new class($state) implements HttpTransportInterface
        {
            /**
             * @param  array{calls: int, queries: list<array<string, mixed>>}  $state
             */
            public function __construct(private array &$state) {}

            public function get(string $path, array $query): array
            {
                $this->state['calls']++;
                $this->state['queries'][] = $query;

                if ($this->state['calls'] === 1) {
                    return [
                        'success' => false,
                        'error' => [
                            'code' => 605,
                            'type' => 'invalid_language',
                            'info' => 'Invalid language.',
                        ],
                    ];
                }

                return [
                    'location' => [
                        'name' => 'Lisbon',
                        'country' => 'Portugal',
                        'region' => 'Lisboa',
                        'lat' => '38.717',
                        'lon' => '-9.133',
                    ],
                    'current' => [
                        'observation_time' => '10:00 AM',
                        'temperature' => 20,
                        'weather_descriptions' => ['Clear'],
                        'weather_icons' => [],
                        'wind_speed' => 10,
                        'wind_dir' => 'W',
                        'pressure' => 1020,
                        'humidity' => 60,
                        'feelslike' => 20,
                    ],
                ];
            }
        };

        $client = new WeatherStackClient('secret-key', $transport);
        $result = $client->current('Lisbon', units: 'm', language: 'pt');

        $this->assertSame(2, $state['calls']);
        $this->assertArrayHasKey('language', $state['queries'][0]);
        $this->assertSame('pt', $state['queries'][0]['language']);
        $this->assertArrayNotHasKey('language', $state['queries'][1]);
        $this->assertSame('Lisbon', $result->locationName);
    }
}
