<?php

namespace App\Http\Controllers;

use App\Models\ServiceLookup;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class StoreServiceLookupController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'string', Rule::in(['viacep', 'weatherstack'])],
            'input' => ['required', 'string', 'max:255'],
            'payload' => ['required', 'array'],
        ]);

        if ($validated['type'] === 'viacep') {
            Validator::make($validated['payload'], [
                'cep' => ['required', 'string', 'max:32'],
            ])->validate();
        } else {
            Validator::make($validated['payload'], [
                'location_name' => ['required', 'string', 'max:255'],
                'temperature' => ['required', 'integer'],
            ])->validate();
        }

        $lookup = ServiceLookup::query()->create([
            'user_id' => $request->user()?->id,
            'type' => $validated['type'],
            'input_summary' => $validated['input'],
            'response' => $validated['payload'],
        ]);

        return response()->json([
            'id' => $lookup->id,
            'message' => 'Consulta guardada.',
        ], 201);
    }
}
