<?php

namespace Tests\Unit\Services\WeatherStack;

use App\Services\WeatherStack\WeatherStackContainer;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class WeatherStackContainerValidationTest extends TestCase
{
    #[Test]
    public function from_values_rejects_blank_access_key(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('access_key');

        WeatherStackContainer::fromValues('   ');
    }

    #[Test]
    public function from_config_array_rejects_missing_access_key(): void
    {
        $this->expectException(InvalidArgumentException::class);

        WeatherStackContainer::fromConfigArray(['base_uri' => 'https://api.weatherstack.com']);
    }
}
