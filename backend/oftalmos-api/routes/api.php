<?php

use App\Http\Controllers\AdminStatsController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BrandController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\FrameController;
use App\Http\Controllers\NewsletterController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::apiResource('services', ServiceController::class)->only(['index', 'show']);
Route::apiResource('categories', CategoryController::class)->only(['index', 'show']);
Route::apiResource('brands', BrandController::class)->only(['index', 'show']);
Route::apiResource('frames', FrameController::class)->only(['index', 'show']);
Route::get('/appointments/available-slots', [AppointmentController::class, 'availableSlots']);
Route::get('/accessories', [ShopController::class, 'accessories']);
Route::post('/newsletter', [NewsletterController::class, 'subscribe']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    Route::middleware('role:PATIENT')->group(function () {
        Route::post('/appointments', [AppointmentController::class, 'store']);
        Route::get('/my/appointments', [AppointmentController::class, 'mine']);
        Route::patch('/appointments/{appointment}/cancel', [AppointmentController::class, 'cancel']);
        Route::post('/frames/{frame}/reviews', [ShopController::class, 'storeReview']);
    });

    Route::middleware('role:EMPLOYEE,ADMIN')->group(function () {
        Route::get('/appointments', [AppointmentController::class, 'index']);
        Route::post('/appointments/phone', [AppointmentController::class, 'storePhone']);
        Route::patch('/appointments/{appointment}/status', [AppointmentController::class, 'updateStatus']);
        Route::get('/admin/stats', [AdminStatsController::class, 'index']);
    });

    Route::middleware('role:ADMIN')->group(function () {
        Route::apiResource('services', ServiceController::class)->except(['index', 'show']);
        Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
        Route::apiResource('brands', BrandController::class)->except(['index', 'show']);
        Route::apiResource('frames', FrameController::class)->except(['index', 'show']);

        Route::get('/orders', [OrderController::class, 'index']);
        Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus']);
        Route::get('/newsletter', [NewsletterController::class, 'index']);
        Route::post('/newsletter/send', [NewsletterController::class, 'send']);
        Route::delete('/newsletter/{subscriber}', [NewsletterController::class, 'destroy']);

        Route::get('/users', [UserController::class, 'index']);
        Route::patch('/users/{user}/role', [UserController::class, 'updateRole']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
    });
});
