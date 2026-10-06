<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\JobController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TalentController;
use Illuminate\Support\Facades\Route;

Route::get('/csrf', fn () => response()->json(['token' => csrf_token()])->header('Cache-Control', 'no-store'));
Route::get('/auth/me', [AuthController::class, 'me']);
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:register');
Route::post('/auth/logout', [AuthController::class, 'logout']);
Route::get('/settings', [SettingsController::class, 'show']);
Route::get('/jobs', [JobController::class, 'index']);
Route::get('/jobs/{slug}', [JobController::class, 'show']);
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/photo', [ProfileController::class, 'uploadPhoto'])->middleware('throttle:20,1');
    Route::delete('/profile/photo', [ProfileController::class, 'removePhoto']);
    Route::get('/profile/resume', [ProfileController::class, 'ownResume']);
    Route::get('/users/{usuario}/photo', [ProfileController::class, 'photo']);
    Route::post('/applications', [ApplicationController::class, 'store'])->middleware('throttle:applications');
    Route::get('/applications/mine', [ApplicationController::class, 'mine']);
    Route::get('/applications/profile', [ApplicationController::class, 'profile']);
    Route::get('/applications/{candidatura}/resume', [ApplicationController::class, 'resumeUrl']);
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/overview', [AdminController::class, 'overview']);
        Route::get('/talents', [TalentController::class, 'index']);
        Route::get('/talents/{candidato}', [TalentController::class, 'show']);
        Route::get('/talents/{candidato}/resume', [ProfileController::class, 'resumeUrl']);
        Route::post('/talents/{candidato}/assign', [TalentController::class, 'assign']);
        Route::get('/jobs', [JobController::class, 'adminIndex']);
        Route::get('/jobs/{vaga}', [JobController::class, 'adminShow']);
        Route::post('/jobs', [JobController::class, 'store']);
        Route::put('/jobs/{vaga}', [JobController::class, 'update']);
        Route::get('/applications', [ApplicationController::class, 'adminIndex']);
        Route::get('/applications/{candidatura}', [ApplicationController::class, 'show']);
        Route::patch('/applications/{candidatura}/status', [ApplicationController::class, 'updateStatus']);
        Route::get('/applications/{candidatura}/resume', [ApplicationController::class, 'resumeUrl']);
        Route::get('/settings', [SettingsController::class, 'show']);
        Route::put('/settings', [SettingsController::class, 'update']);
    });
});
Route::fallback(fn () => response()->json(['message' => 'Rota não encontrada.'], 404));
