<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\InspectionImageController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\SiteInspectionController;
use App\Http\Controllers\Api\SiteInspectionFileController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:10,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/dashboard', DashboardController::class);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::apiResource('site-inspections', SiteInspectionController::class);
    Route::post('/inspection-images', [InspectionImageController::class, 'store']);
});

// The app opens these links without a login token. The signature in the link proves
// that the backend made it, and it stops working after 30 minutes.
Route::middleware('signed')->group(function () {
    Route::get('/site-inspections/{siteInspection}/signature', [SiteInspectionFileController::class, 'signature'])
        ->name('site-inspections.signature');
    Route::get('/inspection-images/{inspectionImage}', [InspectionImageController::class, 'show'])
        ->name('inspection-images.show');
});
