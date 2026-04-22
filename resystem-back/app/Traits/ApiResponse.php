<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;
use Response;

trait ApiResponse
{
    protected function success($data, ?string $message = null, int $code = 200): JsonResponse
    {
        return response()->json([
            'status' => 'Success',
            'message' => $message,
            'data' => $data
        ], $code);
    }

    protected function error(?string $message = null, int $code, $data = null): JsonResponse
    {
        if (config('app.debug') && $code === 422) {
            \Log::error('Validation Failed: ' . $message, ['errors' => $data]);
        }

        return response()->json([
            'status' => 'Error',
            'message' => $message,
            'data' => $data
        ], $code);
    }
}
