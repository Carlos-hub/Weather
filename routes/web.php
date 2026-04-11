<?php

use App\Http\Controllers\StoreServiceLookupController;
use App\Http\Controllers\ViaCepLookupController;
use App\Http\Controllers\WeatherStackCurrentController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:60,1')->group(function (): void {
    Route::get('servicos/viacep/{cep}', ViaCepLookupController::class)
        ->where('cep', '[0-9A-Za-z\-\.]{1,20}')
        ->name('servicos.viacep');

    Route::get('servicos/clima', WeatherStackCurrentController::class)
        ->name('servicos.clima');

    Route::post('servicos/consultas', StoreServiceLookupController::class)
        ->name('servicos.consultas.store');
});
