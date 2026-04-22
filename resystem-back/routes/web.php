<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'resystem API is running',
        'status' => 'success',
        'version' => '1.0.0'
    ]);
});
