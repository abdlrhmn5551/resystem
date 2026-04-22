<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Shift;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ShiftController extends Controller
{
    use ApiResponse;

    public function start(Request $request): JsonResponse
    {
        $request->validate([
            'opening_cash' => 'required|numeric|min:0',
        ]);

        $activeShift = Shift::where('user_id', Auth::id())->where('status', 'active')->first();
        if ($activeShift) {
            return $this->error('A shift is already active on this node.', 422);
        }

        $shift = Shift::create([
            'user_id' => Auth::id(),
            'restaurant_id' => Auth::user()->restaurant_id,
            'start_time' => now(),
            'opening_cash' => $request->opening_cash,
            'status' => 'active',
        ]);

        return $this->success($shift, 'Shift Protocol Initialized.');
    }

    public function end(Request $request): JsonResponse
    {
        $request->validate([
            'closing_cash' => 'required|numeric|min:0',
        ]);

        $shift = Shift::where('user_id', Auth::id())->where('status', 'active')->first();
        if (!$shift) {
            return $this->error('No active shift found to terminate.', 404);
        }

        $shift->update([
            'end_time' => now(),
            'closing_cash' => $request->closing_cash,
            'status' => 'completed',
        ]);

        return $this->success($shift, 'Shift Cycle Terminated Successfully.');
    }

    public function status(): JsonResponse
    {
        $shift = Shift::where('user_id', Auth::id())->where('status', 'active')->first();
        return $this->success($shift);
    }
}
