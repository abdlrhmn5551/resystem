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

        // Check for pending or preparing orders
        $pendingOrders = \App\Models\Order::where('restaurant_id', Auth::user()->restaurant_id)
            ->whereIn('status', ['pending', 'preparing'])
            ->count();

        if ($pendingOrders > 0) {
            return $this->error("Cannot terminate shift: There are {$pendingOrders} pending or preparing orders that must be finalized.", 422);
        }

        // Calculate reconciliation data
        $orders = \App\Models\Order::where('shift_id', $shift->id)->where('status', 'completed')->get();
        $cashSales = $orders->where('payment_method', 'cash')->sum('total_price');
        $cardSales = $orders->where('payment_method', 'card')->sum('total_price');
        
        $drawer = \App\Models\CashDrawer::where('shift_id', $shift->id)->first();
        $withdrawals = $drawer ? $drawer->transactions()->where('type', 'withdraw')->sum('amount') : 0;
        
        $expectedCash = $shift->opening_cash + $cashSales - $withdrawals;
        $difference = $request->closing_cash - $expectedCash;

        $shift->update([
            'end_time' => now(),
            'cash_sales' => $cashSales,
            'card_sales' => $cardSales,
            'withdrawals_total' => $withdrawals,
            'expected_cash' => $expectedCash,
            'closing_cash' => $request->closing_cash,
            'difference' => $difference,
            'total_orders' => $orders->count(),
            'status' => 'completed',
        ]);

        // Close drawer if exists
        if ($drawer) {
            $drawer->update(['status' => 'closed']);
        }

        return $this->success($shift, 'Shift Cycle Terminated Successfully.');
    }

    public function status(): JsonResponse
    {
        $shift = Shift::where('user_id', Auth::id())->where('status', 'active')->first();
        if (!$shift) {
            return $this->success(null);
        }

        $orders = \App\Models\Order::where('shift_id', $shift->id)->where('status', 'completed')->get();
        $cashSales = $orders->where('payment_method', 'cash')->sum('total_price');
        $cardSales = $orders->where('payment_method', 'card')->sum('total_price');
        
        $drawer = \App\Models\CashDrawer::where('shift_id', $shift->id)->first();
        $withdrawals = $drawer ? $drawer->transactions()->where('type', 'withdraw')->sum('amount') : 0;

        return $this->success([
            'shift' => $shift,
            'stats' => [
                'cash_sales' => $cashSales,
                'card_sales' => $cardSales,
                'withdrawals' => $withdrawals,
                'total_orders' => $orders->count(),
                'expected_cash' => $shift->opening_cash + $cashSales - $withdrawals
            ]
        ]);
    }

    public function history(): JsonResponse
    {
        $history = Shift::where('user_id', Auth::id())
            ->where('status', 'completed')
            ->orderBy('end_time', 'desc')
            ->take(10)
            ->get();
            
        return $this->success($history);
    }

    public function dashboardIndex(): JsonResponse
    {
        $shifts = Shift::with(['user', 'restaurant'])
            ->orderBy('created_at', 'desc')
            ->paginate(15);
            
        return $this->success($shifts);
    }
}
