<?php

namespace App\Http\Controllers;

use App\Services\WeatherStack\Dto\CurrentWeather;
use App\Services\WeatherStack\Exceptions\ApiErrorException;
use App\Services\WeatherStack\Exceptions\InvalidApiPayloadException;
use App\Services\WeatherStack\Exceptions\WeatherStackException;
use App\Services\WeatherStack\WeatherStackContainer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class WeatherStackCurrentController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        if (! app()->bound(WeatherStackContainer::class)) {
            return response()->json([
                'message' => 'WeatherStack is not configured. Set WEATHERSTACK_ACCESS_KEY in your environment.',
            ], 503);
        }

        $validated = $request->validate([
            'query' => ['required', 'string', 'max:200'],
            'units' => ['sometimes', 'nullable', 'string', 'in:m,s,f'],
            'language' => ['sometimes', 'nullable', 'string', 'in:en,es,pt'],
        ]);

        /** @var WeatherStackContainer $weatherStack */
        $weatherStack = app(WeatherStackContainer::class);

        try {
            $weather = $weatherStack->client()->current(
                $validated['query'],
                $validated['units'] ?? null,
                $validated['language'] ?? null,
            );
        } catch (ApiErrorException $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'error_code' => $e->errorCode,
                'error_type' => $e->errorType,
            ], 422);
        } catch (InvalidApiPayloadException $e) {
            return response()->json(['message' => $e->getMessage()], 502);
        } catch (WeatherStackException $e) {
            report($e);

            return response()->json(['message' => $e->getMessage()], 502);
        } catch (Throwable $e) {
            report($e);

            return response()->json(['message' => 'Weather request failed.'], 502);
        }

        return response()->json($this->toArray($weather));
    }

    /**
     * @return array<string, mixed>
     */
    private function toArray(CurrentWeather $w): array
    {
        return [
            'location_name' => $w->locationName,
            'country' => $w->country,
            'region' => $w->region,
            'latitude' => $w->latitude,
            'longitude' => $w->longitude,
            'observation_time' => $w->observationTime,
            'temperature' => $w->temperature,
            'weather_description' => $w->weatherDescription,
            'weather_icons' => $w->weatherIcons,
            'wind_speed' => $w->windSpeed,
            'wind_direction' => $w->windDirection,
            'pressure' => $w->pressure,
            'humidity_percent' => $w->humidityPercent,
            'feels_like' => $w->feelsLike,
        ];
    }
}
