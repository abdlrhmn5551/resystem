<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Repositories\Interfaces\OrderRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderService
{
    protected $orderRepository;

    public function __construct(OrderRepositoryInterface $orderRepository)
    {
        $this->orderRepository = $orderRepository;
    }

    public function createOrder(array $data)
    {
        return DB::transaction(function () use ($data) {
            $subtotal = 0;
            $itemsData = [];

            foreach ($data['items'] as $item) {
                $product = Product::with('options', 'ingredients')->lockForUpdate()->findOrFail($item['product_id']);

                // Base price
                $unitPrice = $product->price;
                $optionsTotal = 0;

                // Modifiers (options) logic
                $validOptions = [];
                if (isset($item['options']) && is_array($item['options'])) {
                    foreach ($item['options'] as $optionData) {
                        $option = \App\Models\ProductOption::findOrFail($optionData['id']);
                        
                        // Prevent attaching options from a different product
                        if ($option->product_id !== $product->id) {
                            throw new \Exception("Invalid option selected.");
                        }

                        $optionsTotal += $option->price;
                        $validOptions[] = [
                            'id' => $option->id,
                            'name' => $option->name,
                            'priceModifier' => $option->price
                        ];
                    }
                }

                $finalUnitPrice = $unitPrice + $optionsTotal;
                $itemTotal = $finalUnitPrice * $item['quantity'];
                $subtotal += $itemTotal;

                $itemsData[] = [
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'price' => $finalUnitPrice,
                    'total' => $itemTotal,
                    'product_options' => !empty($validOptions) ? $validOptions : null,
                    'restaurant_id' => $product->restaurant_id,
                ];

                // Deduct inventory based on ingredients
                $this->deductIngredientStock($product, $item['quantity']);
            }

            // Simple tax calculation (e.g., 15% if applicable, otherwise 0)
            $taxRate = 0.15; // Could be move to settings
            $tax = $subtotal * $taxRate;
            $totalPrice = $subtotal + $tax;

            $restaurantId = auth()->check() ? auth()->user()->restaurant_id : ($itemsData[0]['restaurant_id'] ?? null);
            $branchId = auth()->check() ? auth()->user()->branch_id : null;

            $order = $this->orderRepository->create([
                'restaurant_id' => $restaurantId,
                'branch_id' => $branchId,
                'table_number' => $data['table_number'] ?? null,
                'user_id' => auth()->id(),
                'order_number' => 'ORD-' . strtoupper(Str::random(8)),
                'status' => $data['status'] ?? 'pending',
                'subtotal' => $subtotal,
                'tax' => $tax,
                'total_price' => $totalPrice,
                'type' => $data['type'] ?? 'dine_in',
                'notes' => $data['notes'] ?? null,
                'editable_until' => now()->addMinutes(2),
            ]);

            foreach ($itemsData as $itemData) {
                unset($itemData['restaurant_id']);
                $order->items()->create($itemData);
            }

            if (isset($data['payment_method']) && $data['payment_method'] === 'cash') {
                $drawer = \App\Models\CashDrawer::where('cashier_id', auth()->id())
                    ->where('status', 'open')
                    ->first();
                if ($drawer) {
                    $drawer->increment('current_balance', $totalPrice);
                }
            }

            $order->load('items.product', 'items.product.category');
            
            // Dispatch the WebSocket event
            event(new \App\Events\OrderCreated($order));

            return $order;
        });
    }

    protected function deductIngredientStock(Product $product, int $quantity)
    {
        // Many-to-Many relationship defined in Product.php
        foreach ($product->ingredients as $ingredient) {
            $lockedIngredient = \App\Models\Ingredient::lockForUpdate()->findOrFail($ingredient->id);
            $amountToDeduct = $ingredient->pivot->quantity_used * $quantity;
            
            if ($lockedIngredient->stock < $amountToDeduct) {
                throw new \Exception("Insufficient stock for {$lockedIngredient->name}");
            }
            
            $lockedIngredient->decrement('stock', $amountToDeduct);

            // Record stock movement
            DB::table('stock_movements')->insert([
                'id' => Str::uuid(),
                'restaurant_id' => $product->restaurant_id,
                'ingredient_id' => $lockedIngredient->id,
                'user_id' => auth()->id(),
                'type' => 'out',
                'quantity' => $amountToDeduct,
                'reason' => 'Order deduction',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function updateStatus(string $id, string $status)
    {
        return $this->orderRepository->update($id, ['status' => $status]);
    }
}
