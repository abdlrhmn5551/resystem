<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ModifierAnalyticsController extends Controller
{
    /**
     * Get popular modifiers based on usage count.
     */
    public function popularModifiers(Request $request)
    {
        $restaurantId = $request->user()->restaurant_id ?? $request->header('X-Restaurant-ID');
        
        $popular = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->whereNotNull('order_items.product_options')
            ->where('orders.status', 'completed')
            ->when($restaurantId, function ($query, $id) {
                return $query->where('orders.restaurant_id', $id);
            })
            ->pluck('product_options');

        $counts = [];

        foreach ($popular as $optionsJson) {
            $options = json_decode($optionsJson, true);
            if (is_array($options)) {
                foreach ($options as $option) {
                    $name = $option['name'] ?? 'Unknown';
                    if (!isset($counts[$name])) {
                        $counts[$name] = 0;
                    }
                    $counts[$name]++;
                }
            }
        }

        arsort($counts);
        
        $result = [];
        $i = 0;
        foreach ($counts as $name => $count) {
            if ($i++ >= 10) break;
            $result[] = [
                'name' => $name,
                'usage_count' => $count
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }
}
