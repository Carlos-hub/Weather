<?php

namespace App\Services\ViaCEP\Dto;

readonly final class CepAddress
{
    public function __construct(
        public string $cep,
        public string $logradouro,
        public string $complemento,
        public string $unidade,
        public string $bairro,
        public string $localidade,
        public string $uf,
        public string $estado,
        public string $regiao,
        public string $ibge,
        public string $gia,
        public string $ddd,
        public string $siafi,
    ) {}

    /**
     * @param  array<string, mixed>  $payload
     */
    public static function fromApiPayload(array $payload): self
    {
        return new self(
            cep: self::string($payload, 'cep'),
            logradouro: self::string($payload, 'logradouro'),
            complemento: self::string($payload, 'complemento'),
            unidade: self::string($payload, 'unidade'),
            bairro: self::string($payload, 'bairro'),
            localidade: self::string($payload, 'localidade'),
            uf: self::string($payload, 'uf'),
            estado: self::string($payload, 'estado'),
            regiao: self::string($payload, 'regiao'),
            ibge: self::string($payload, 'ibge'),
            gia: self::string($payload, 'gia'),
            ddd: self::string($payload, 'ddd'),
            siafi: self::string($payload, 'siafi'),
        );
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private static function string(array $row, string $key): string
    {
        $value = $row[$key] ?? '';

        return is_string($value) || is_numeric($value) ? (string) $value : '';
    }
}
