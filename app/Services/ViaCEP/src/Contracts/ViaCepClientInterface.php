<?php

namespace App\Services\ViaCEP\Contracts;

use App\Services\ViaCEP\Dto\CepAddress;

interface ViaCepClientInterface
{
    /**
     * Looks up address data for a Brazilian CEP ([ViaCEP](https://viacep.com.br/)).
     * Validates 8 digits locally before calling the API.
     *
     * @param  non-empty-string  $cep  Digits only or commonly formatted (e.g. 01001-000).
     */
    public function lookup(string $cep): CepAddress;
}
