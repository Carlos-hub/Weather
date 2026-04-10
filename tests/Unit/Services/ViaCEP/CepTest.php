<?php

namespace Tests\Unit\Services\ViaCEP;

use App\Services\ViaCEP\Exceptions\InvalidCepFormatException;
use App\Services\ViaCEP\ValueObjects\Cep;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class CepTest extends TestCase
{
    #[Test]
    public function it_accepts_eight_digits(): void
    {
        $cep = Cep::fromUserInput('01001000');

        $this->assertSame('01001000', $cep->digits);
    }

    #[Test]
    public function it_strips_hyphen_and_keeps_eight_digits(): void
    {
        $cep = Cep::fromUserInput('01001-000');

        $this->assertSame('01001000', $cep->digits);
    }

    #[Test]
    #[DataProvider('invalidCepProvider')]
    public function it_rejects_invalid_formats(string $input): void
    {
        $this->expectException(InvalidCepFormatException::class);

        Cep::fromUserInput($input);
    }

    /**
     * @return iterable<string, array{0: string}>
     */
    public static function invalidCepProvider(): iterable
    {
        yield 'nine digits' => ['950100100'];
        yield 'alphanumeric' => ['95010A10'];
        yield 'space breaks digit count' => ['95010 10'];
        yield 'seven digits' => ['1234567'];
        yield 'empty after strip' => ['abcdefgh'];
        yield 'empty string' => [''];
    }
}
