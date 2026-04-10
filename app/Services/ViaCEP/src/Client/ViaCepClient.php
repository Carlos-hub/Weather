<?php

namespace App\Services\ViaCEP\Client;

use App\Services\ViaCEP\Contracts\HttpTransportInterface;
use App\Services\ViaCEP\Contracts\ViaCepClientInterface;
use App\Services\ViaCEP\Dto\CepAddress;
use App\Services\ViaCEP\Exceptions\CepNotFoundException;
use App\Services\ViaCEP\ValueObjects\Cep;

final class ViaCepClient implements ViaCepClientInterface
{
    public function __construct(
        private readonly HttpTransportInterface $transport,
    ) {}

    public function lookup(string $cep): CepAddress
    {
        $normalized = Cep::fromUserInput($cep);

        $path = sprintf('ws/%s/json/', $normalized->digits);
        $data = $this->transport->get($path, []);

        if (isset($data['erro']) && $data['erro'] === true) {
            throw new CepNotFoundException(sprintf('CEP %s was not found in ViaCEP.', $normalized->digits));
        }

        return CepAddress::fromApiPayload($data);
    }
}
