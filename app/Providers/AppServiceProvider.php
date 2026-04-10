<?php

namespace App\Providers;

use App\Services\ViaCEP\ViaCepContainer;
use App\Services\WeatherStack\WeatherStackContainer;
use Carbon\CarbonImmutable;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(Client::class, function (): Client {
            $config = [
                'timeout' => config('services.guzzle.timeout', 30.0),
            ];

            $baseUri = config('services.guzzle.base_uri');
            if (is_string($baseUri) && $baseUri !== '') {
                $config['base_uri'] = $baseUri;
            }

            return new Client($config);
        });

        $this->registerWeatherStackContainer();

        $this->app->singleton(ViaCepContainer::class, function (): ViaCepContainer {
            /** @var array{base_uri?: string} $config */
            $config = config('services.viacep', []);

            return ViaCepContainer::fromConfigArray($config);
        });
    }

    protected function registerWeatherStackContainer(): void
    {
        $key = config('services.weatherstack.access_key');

        if (! is_string($key) || trim($key) === '') {
            return;
        }

        $this->app->singleton(WeatherStackContainer::class, function (): WeatherStackContainer {
            /** @var array{access_key?: string, base_uri?: string} $config */
            $config = config('services.weatherstack', []);

            return WeatherStackContainer::fromConfigArray($config);
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
