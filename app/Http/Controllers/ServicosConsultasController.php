<?php

namespace App\Http\Controllers;

use App\Models\ServiceLookup;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServicosConsultasController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'type' => ['sometimes', 'nullable', 'in:viacep,weatherstack'],
            'q' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $lookups = ServiceLookup::query()
            ->when($filters['type'] ?? null, fn ($query, string $type) => $query->where('type', $type))
            ->when($filters['q'] ?? null, fn ($query) => $query->where(
                'input_summary',
                'like',
                '%'.$filters['q'].'%',
            ))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('servicos/consultas', [
            'filters' => [
                'type' => $filters['type'] ?? '',
                'q' => $filters['q'] ?? '',
            ],
            'lookups' => $lookups,
        ]);
    }
}
