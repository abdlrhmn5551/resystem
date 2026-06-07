<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\CategoryController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\EmployeeController;
use App\Http\Controllers\API\BranchController;
use App\Http\Controllers\API\ShiftController;
use App\Http\Controllers\API\ReportsController;
use App\Http\Controllers\API\IngredientController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Broadcast;

Broadcast::routes(['middleware' => ['auth:sanctum']]);

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::prefix('auth')->middleware('throttle:login')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/pos/login', [AuthController::class, 'posLogin']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {
    Route::apiResource('categories', CategoryController::class);
    Route::post('products/upload-image', [ProductController::class, 'uploadImage']);
    Route::apiResource('products', ProductController::class);
    Route::apiResource('orders', OrderController::class);
    Route::apiResource('employees', EmployeeController::class);
    Route::apiResource('branches', BranchController::class);
    Route::apiResource('ingredients', IngredientController::class);
    Route::put('orders/{order}/status', [OrderController::class, 'updateStatus']);
    Route::apiResource('tables', \App\Http\Controllers\API\TableController::class);

    Route::get('reports/summary', [ReportsController::class, 'getSummary']);
    Route::get('reports/top-products', [ReportsController::class, 'getTopProducts']);
    Route::get('analytics/modifiers', [\App\Http\Controllers\API\ModifierAnalyticsController::class, 'popularModifiers']);

    Route::post('shifts/start', [ShiftController::class, 'start']);
    Route::post('shifts/end', [ShiftController::class, 'end']);
    Route::get('shifts/current', [ShiftController::class, 'status']);
    Route::get('shifts/history', [ShiftController::class, 'history']);
    Route::get('dashboard/shifts', [ShiftController::class, 'dashboardIndex']);

    Route::post('cash-drawer/start', [\App\Http\Controllers\API\CashDrawerController::class, 'start']);
    Route::get('cash-drawer/status', [\App\Http\Controllers\API\CashDrawerController::class, 'status']);
    Route::post('cash-drawer/withdraw', [\App\Http\Controllers\API\CashDrawerController::class, 'withdraw']);

    Route::get('pos/orders/pending', [OrderController::class, 'pendingOrders']);
    Route::post('pos/orders/{id}/accept', [OrderController::class, 'acceptOrder']);
    Route::post('pos/orders/{id}/reject', [OrderController::class, 'rejectOrder']);
    Route::post('pos/orders/{id}/status', [OrderController::class, 'updateStatus']);
});

// Guest QR ordering
Route::prefix('guest')->group(function () {
    Route::post('orders', [OrderController::class, 'store'])->middleware('throttle:checkout');
    Route::get('orders/{order}', [OrderController::class, 'guestShow']);
    Route::put('orders/{order}', [OrderController::class, 'update'])->middleware('throttle:checkout');
    Route::delete('orders/{order}', [OrderController::class, 'destroy']);
    Route::get('products', [ProductController::class, 'index']);
    Route::get('categories', [CategoryController::class, 'index']);
});

Route::post('menu/orders', [OrderController::class, 'store'])->middleware('throttle:checkout');
