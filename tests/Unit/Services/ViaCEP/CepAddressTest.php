<?php

namespace Tests\Unit\Services\ViaCEP;

use App\Services\ViaCEP\Dto\CepAddress;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class CepAddressTest extends TestCase
{
    #[Test]
    public function it_maps_via_cep_json_payload(): void
    {
        $payload = [
            'cep' => '01001-000',
            'logradouro' => 'Praça da Sé',
            'complemento' => 'lado ímpar',
            'unidade' => '',
            'bairro' => 'Sé',
            'localidade' => 'São Paulo',
            'uf' => 'SP',
            'estado' => 'São Paulo',
            'regiao' => 'Sudeste',
            'ibge' => '3550308',
            'gia' => '1004',
            'ddd' => '11',
            'siafi' => '7107',
        ];

        $dto = CepAddress::fromApiPayload($payload);

        $this->assertSame('01001-000', $dto->cep);
        $this->assertSame('Praça da Sé', $dto->logradouro);
        $this->assertSame('lado ímpar', $dto->complemento);
        $this->assertSame('', $dto->unidade);
        $this->assertSame('Sé', $dto->bairro);
        $this->assertSame('São Paulo', $dto->localidade);
        $this->assertSame('SP', $dto->uf);
        $this->assertSame('São Paulo', $dto->estado);
        $this->assertSame('Sudeste', $dto->regiao);
        $this->assertSame('3550308', $dto->ibge);
        $this->assertSame('1004', $dto->gia);
        $this->assertSame('11', $dto->ddd);
        $this->assertSame('7107', $dto->siafi);
    }
}
