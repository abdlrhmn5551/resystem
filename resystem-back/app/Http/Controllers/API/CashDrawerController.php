<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CashDrawer;
use App\Models\CashTransaction;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CashDrawerController extends Controller
{
    use ApiResponse;

    public function start(Request $request)
    {
        $request->validate([
            'opening_balance' => 'required|numeric|min:0',
            'shift_id' => 'required|exists:shifts,id',
        ]);

        // Check if there is already an open drawer for this shift
        $existingDrawer = CashDrawer::where('shift_id', $request->shift_id)
            ->where('cashier_id', auth()->id())
            ->where('status', 'open')
            ->first();

        if ($existingDrawer) {
            return $this->error('A cash drawer is already open for this shift.', 400);
        }

        $drawer = CashDrawer::create([
            'restaurant_id' => auth()->user()->restaurant_id,
            'branch_id' => auth()->user()->branch_id,
            'cashier_id' => auth()->id(),
            'shift_id' => $request->shift_id,
            'opening_balance' => $request->opening_balance,
            'current_balance' => $request->opening_balance,
            'status' => 'open',
        ]);

        return $this->success($drawer, 'Cash drawer started successfully', 201);
    }

    public function status()
    {
        $drawer = CashDrawer::where('cashier_id', auth()->id())
            ->where('status', 'open')
            ->with(['transactions' => function ($query) {
                $query->orderBy('created_at', 'desc');
            }])
            ->first();

        if (!$drawer) {
            return $this->success(null, 'No active cash drawer found');
        }

        $totalSales = $drawer->current_balance - $drawer->opening_balance + $drawer->transactions()->where('type', 'withdraw')->sum('amount');

        return $this->success([
            'drawer' => $drawer,
            'total_sales' => max(0, $totalSales),
            'withdrawals' => $drawer->transactions()->where('type', 'withdraw')->sum('amount')
        ]);
    }

    public function withdraw(Request $request)
    {
        $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'reason' => 'required|string|max:255',
        ]);

        return DB::transaction(function () use ($request) {
            $drawer = CashDrawer::where('cashier_id', auth()->id())
                ->where('status', 'open')
                ->lockForUpdate()
                ->first();

            if (!$drawer) {
                return $this->error('No active cash drawer found', 400);
            }

            if ($drawer->current_balance < $request->amount) {
                return $this->error('Insufficient funds in the cash drawer', 400);
            }

            CashTransaction::create([
                'cash_drawer_id' => $drawer->id,
                'type' => 'withdraw',
                'amount' => $request->amount,
                'reason' => $request->reason,
            ]);

            $drawer->decrement('current_balance', $request->amount);

            return $this->success(null, 'Cash withdrawn successfully');
        });
    }
}
