<?php

namespace App\Services\ViaCEP\ValueObjects;

use App\Services\ViaCEP\Exceptions\InvalidCepFormatException;

/**
 * Brazilian CEP: exactly 8 digits ([ViaCEP](https://viacep.com.br/) validates format before calling the webservice).
 */
final readonly class Cep
{
    private function __construct(
        public string $digits,
    ) {}

    /**
     * @param  non-empty-string  $input  Raw CEP; non-digits are stripped. Result must be exactly 8 digits.
     */
    public static function fromUserInput(string $input): self
    {
        $digits = preg_replace('/\D/', '', $input) ?? '';

        if (strlen($digits) !== 8) {
            throw new InvalidCepFormatException(
                'CEP must contain exactly 8 digits after removing separators (hyphen, space, etc.).',
            );
        }

        return new self($digits);
    }
}
