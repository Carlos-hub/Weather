<?php

namespace App\Http\Controllers;

use App\Services\ViaCEP\Dto\CepAddress;
use App\Services\ViaCEP\Exceptions\CepNotFoundException;
use App\Services\ViaCEP\Exceptions\InvalidCepFormatException;
use App\Services\ViaCEP\ViaCepContainer;
use Illuminate\Http\JsonResponse;
use Throwable;

class ViaCepLookupController extends Controller
{
    public function __construct(
        private readonly ViaCepContainer $viaCep,
    ) {}

    public function __invoke(string $cep): JsonResponse
    {
        try {
            $address = $this->viaCep->client()->lookup($cep);
        } catch (InvalidCepFormatException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        } catch (CepNotFoundException $e) {
            return response()->json(['message' => $e->getMessage()], 404);
        } catch (Throwable $e) {
            report($e);

            return response()->json(['message' => 'ViaCEP request failed.'], 502);
        }

        return response()->json($this->toArray($address));
    }

    /**
     * @return array<string, string>
     */
    private function toArray(CepAddress $a): array
    {
        return [
            'cep' => $a->cep,
            'logradouro' => $a->logradouro,
            'complemento' => $a->complemento,
            'unidade' => $a->unidade,
            'bairro' => $a->bairro,
            'localidade' => $a->localidade,
            'uf' => $a->uf,
            'estado' => $a->estado,
            'regiao' => $a->regiao,
            'ibge' => $a->ibge,
            'gia' => $a->gia,
            'ddd' => $a->ddd,
            'siafi' => $a->siafi,
        ];
    }
}
