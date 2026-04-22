<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\CategoryController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\EmployeeController;
use App\Http\Controllers\API\BranchController;
use App\Http\Controllers\API\ShiftController;
use App\Http\Controllers\API\ReportsController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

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
    Route::apiResource('products', ProductController::class);
    Route::apiResource('orders', OrderController::class);
    Route::apiResource('employees', EmployeeController::class);
    Route::apiResource('branches', BranchController::class);
    Route::put('orders/{order}/status', [OrderController::class, 'updateStatus']);

    Route::get('reports/summary', [ReportsController::class, 'getSummary']);
    Route::get('reports/top-products', [ReportsController::class, 'getTopProducts']);

    Route::post('shifts/start', [ShiftController::class, 'start']);
    Route::post('shifts/end', [ShiftController::class, 'end']);
    Route::get('shifts/status', [ShiftController::class, 'status']);

    Route::post('cash-drawer/start', [\App\Http\Controllers\API\CashDrawerController::class, 'start']);
    Route::get('cash-drawer/status', [\App\Http\Controllers\API\CashDrawerController::class, 'status']);
    Route::post('cash-drawer/withdraw', [\App\Http\Controllers\API\CashDrawerController::class, 'withdraw']);

    Route::get('pos/orders/pending', [OrderController::class, 'pendingOrders']);
    Route::post('pos/orders/{id}/accept', [OrderController::class, 'acceptOrder']);
    Route::post('pos/orders/{id}/reject', [OrderController::class, 'rejectOrder']);
});

// Guest QR ordering
Route::prefix('guest')->group(function () {
    Route::post('orders', [OrderController::class, 'store'])->middleware('throttle:checkout');
    Route::get('products', [ProductController::class, 'index']);
    Route::get('categories', [CategoryController::class, 'index']);
});

Route::post('menu/orders', [OrderController::class, 'store'])->middleware('throttle:checkout');
