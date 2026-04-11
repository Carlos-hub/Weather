<?php

namespace App\Services\WeatherStack\Client;

use App\Services\WeatherStack\Contracts\HttpTransportInterface;
use App\Services\WeatherStack\Contracts\WeatherStackClientInterface;
use App\Services\WeatherStack\Dto\CurrentWeather;
use App\Services\WeatherStack\Exceptions\ApiErrorException;

final class WeatherStackClient implements WeatherStackClientInterface
{
    /** Erro da API quando o plano não inclui o parâmetro {@see https://weatherstack.com/documentation}. */
    private const INVALID_LANGUAGE_ERROR_CODE = 605;

    public function __construct(
        private readonly string $accessKey,
        private readonly HttpTransportInterface $transport,
    ) {}

    public function current(
        string $query,
        ?string $units = null,
        ?string $language = null,
    ): CurrentWeather {
        $params = $this->queryParams($query, $units, $language);
        $data = $this->transport->get('current', $params);

        if ($this->isErrorResponse($data)) {
            $error = $this->normalizeErrorPayload($data);
            $code = (int) ($error['code'] ?? 0);

            if (
                $code === self::INVALID_LANGUAGE_ERROR_CODE
                && $language !== null
                && $language !== ''
            ) {
                $data = $this->transport->get(
                    'current',
                    $this->queryParams($query, $units, null),
                );

                if ($this->isErrorResponse($data)) {
                    throw ApiErrorException::fromPayload($this->normalizeErrorPayload($data));
                }
            } else {
                throw ApiErrorException::fromPayload($error);
            }
        }

        return CurrentWeather::fromApiPayload($data);
    }

    /**
     * @return array<string, string>
     */
    private function queryParams(
        string $query,
        ?string $units,
        ?string $language,
    ): array {
        return array_merge(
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
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function isErrorResponse(array $data): bool
    {
        return array_key_exists('success', $data) && $data['success'] === false;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeErrorPayload(array $data): array
    {
        $error = $data['error'] ?? [];

        return is_array($error) ? $error : [];
    }
}
