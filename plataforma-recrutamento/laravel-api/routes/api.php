<?php

use App\Http\Controllers\JobController;
use Illuminate\Support\Facades\Route;

// A interface atual continua usando tRPC; estas rotas são a camada Laravel preparada para a migração.
Route::get('/jobs', [JobController::class, 'index']);
Route::get('/jobs/{slug}', [JobController::class, 'show']);
