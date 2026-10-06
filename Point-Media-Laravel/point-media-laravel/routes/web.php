<?php

use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::prefix('api')->group(base_path('routes/api.php'));
Route::get('/curriculos/{candidatura}/download', [ApplicationController::class, 'download'])
    ->middleware(['auth', 'signed:relative'])->name('resume.download');
Route::get('/talentos/{candidato}/curriculo', [ProfileController::class, 'download'])
    ->middleware(['auth', 'signed:relative'])->name('talent.resume');
Route::view('/{path?}', 'app')->where('path', '^(?!api(?:/|$)|curriculos(?:/|$)|talentos(?:/|$)|build(?:/|$)|storage(?:/|$)).*');
