<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ReportsController extends Controller
{
    use ApiResponse;

    public function getSummary(): JsonResponse
    {
        $totalSales = Order::where('status', 'completed')->sum('total_price');
        $totalOrders = Order::count();
        $avgOrderValue = $totalOrders > 0 ? $totalSales / $totalOrders : 0;

        // Mocking some trend data for now until we have more historical data
        $summary = [
            'totalSales' => $totalSales,
            'totalOrders' => $totalOrders,
            'avgOrderValue' => round($avgOrderValue, 2),
            'activeCustomers' => Order::distinct('customer_name')->count('customer_name') ?: 0,
            'revenueTrend' => [
                ['name' => 'Mon', 'revenue' => 4500],
                ['name' => 'Tue', 'revenue' => 5200],
                ['name' => 'Wed', 'revenue' => 4800],
                ['name' => 'Thu', 'revenue' => 6100],
                ['name' => 'Fri', 'revenue' => 5900],
                ['name' => 'Sat', 'revenue' => 8200],
                ['name' => 'Sun', 'revenue' => 7400],
            ]
        ];

        return $this->success($summary);
    }

    public function getTopProducts(): JsonResponse
    {
        $topProducts = OrderItem::select('product_id', DB::raw('SUM(quantity) as total_sold'))
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->with('product')
            ->get();

        return $this->success($topProducts);
    }
}
