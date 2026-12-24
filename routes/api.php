<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\PenggunaController;
use App\Http\Controllers\AuthController;

// Authentication Routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
});

// Public Media Route
Route::get('/media', [MediaController::class, 'index']);

// Creator Studio Routes
Route::middleware(['auth:api', 'role:creator'])->group(function () {
    Route::apiResource('media', MediaController::class)
        ->except(['index'])
        ->parameters(['media' => 'media']);
});

// Pengguna Routes
Route::get('/pengguna/{pengguna}/koleksi', [PenggunaController::class, 'koleksi']);

Route::post('/pengguna/{pengguna}/koleksi/{media}', [PenggunaController::class, 'tambahKoleksi']);

Route::delete('/pengguna/{pengguna}/koleksi/{media}', [PenggunaController::class, 'hapusKoleksi']);