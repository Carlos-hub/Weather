<?php

namespace App\Services\WeatherStack\Client;

use App\Services\WeatherStack\Contracts\HttpTransportInterface;
use App\Services\WeatherStack\Contracts\WeatherStackClientInterface;
use App\Services\WeatherStack\Dto\CurrentWeather;
use App\Services\WeatherStack\Exceptions\ApiErrorException;

final class WeatherStackClient implements WeatherStackClientInterface
{
    public function __construct(
        private readonly string $accessKey,
        private readonly HttpTransportInterface $transport,
    ) {}

    public function current(
        string $query,
        ?string $units = null,
        ?string $language = null,
    ): CurrentWeather {
        $params = array_merge(
            [
                'access_key' => $this->accessKey,
                'query' => $query,
            ],
            array_filter(
                [
                    'units' => $units,
                    'language' => $language,
                ],
                static fn (?string $value): bool => $value !== null && $value !== '',
            ),
        );

        $data = $this->transport->get('current', $params);

        if (array_key_exists('success', $data) && $data['success'] === false) {
            $error = $data['error'] ?? [];
            $error = is_array($error) ? $error : [];

            throw ApiErrorException::fromPayload($error);
        }

        return CurrentWeather::fromApiPayload($data);
    }
}
