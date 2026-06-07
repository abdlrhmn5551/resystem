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
            $expectedRestaurantId = null;

            foreach ($data['items'] as $item) {
                $product = Product::with('options', 'ingredients')->lockForUpdate()->findOrFail($item['product_id']);

                if ($expectedRestaurantId === null) {
                    $expectedRestaurantId = $product->restaurant_id;
                } elseif ($expectedRestaurantId !== $product->restaurant_id) {
                    throw new \Exception("Security Violation: All items in an order must belong to the same restaurant.");
                }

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
                    'notes' => $item['notes'] ?? null,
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
            $shift = auth()->check() ? \App\Models\Shift::where('user_id', auth()->id())->where('status', 'active')->first() : null;

            $tableId = $data['table_id'] ?? null;
            if (!$tableId && !empty($data['table_number'])) {
                $table = \App\Models\Table::where('table_number', $data['table_number'])
                            ->where('restaurant_id', $restaurantId)
                            ->first();
                if ($table) {
                    $tableId = $table->id;
                }
            }

            $order = $this->orderRepository->create([
                'restaurant_id' => $restaurantId,
                'branch_id' => $branchId,
                'shift_id' => $shift?->id,
                'table_id' => $tableId,
                'table_number' => $data['table_number'] ?? null,
                'user_id' => auth()->id(),
                'order_number' => 'ORD-' . strtoupper(Str::random(8)),
                'status' => ($data['source_type'] ?? null) === 'pos_cashier' ? 'accepted' : ($data['status'] ?? 'pending'),
                'subtotal' => $subtotal,
                'tax' => $tax,
                'total_price' => $totalPrice,
                'type' => $data['type'] ?? 'dine_in',
                'source_type' => $data['source_type'] ?? null,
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

            $order->load('items.product', 'items.product.category', 'items.product.ingredients');
            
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
            
            if ($lockedIngredient->current_stock < $amountToDeduct) {
                throw new \Exception("Insufficient stock for {$lockedIngredient->name}");
            }
            
            $lockedIngredient->decrement('current_stock', $amountToDeduct);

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
        $order = $this->orderRepository->update($id, ['status' => $status]);
        return $order;
    }

    public function updateOrder(string $id, array $data)
    {
        return DB::transaction(function () use ($id, $data) {
            $order = Order::with('items.product.ingredients')->lockForUpdate()->findOrFail($id);

            // Revert stock for existing items
            foreach ($order->items as $item) {
                if ($item->product) {
                    $this->revertIngredientStock($item->product, $item->quantity, $order->restaurant_id);
                }
            }

            // Delete old items
            $order->items()->delete();

            $subtotal = 0;
            $itemsData = [];

            foreach ($data['items'] as $item) {
                $product = Product::with('options', 'ingredients')->lockForUpdate()->findOrFail($item['product_id']);

                // Base price
                $unitPrice = $product->price;
                $optionsTotal = 0;

                // Modifiers logic
                $validOptions = [];
                if (isset($item['options']) && is_array($item['options'])) {
                    foreach ($item['options'] as $optionData) {
                        $option = \App\Models\ProductOption::findOrFail($optionData['id']);
                        if ($option->product_id === $product->id) {
                            $optionsTotal += $option->price;
                            $validOptions[] = [
                                'id' => $option->id,
                                'name' => $option->name,
                                'priceModifier' => $option->price
                            ];
                        }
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
                    'notes' => $item['notes'] ?? null,
                ];

                // Deduct inventory
                $this->deductIngredientStock($product, $item['quantity']);
            }

            $taxRate = 0.15;
            $tax = $subtotal * $taxRate;
            $totalPrice = $subtotal + $tax;

            $order->update([
                'subtotal' => $subtotal,
                'tax' => $tax,
                'total_price' => $totalPrice,
                'notes' => $data['notes'] ?? $order->notes,
                'table_number' => $data['table_number'] ?? $order->table_number,
                // Do not update editable_until to reset the timer unless intended, here we keep the original timer.
            ]);

            foreach ($itemsData as $itemData) {
                $order->items()->create($itemData);
            }

            $order->load('items.product', 'items.product.category', 'items.product.ingredients');
            
            event(new \App\Events\OrderStatusUpdated($order));

            return $order;
        });
    }

    protected function revertIngredientStock(Product $product, int $quantity, string $restaurantId)
    {
        foreach ($product->ingredients as $ingredient) {
            $lockedIngredient = \App\Models\Ingredient::lockForUpdate()->findOrFail($ingredient->id);
            $amountToRevert = $ingredient->pivot->quantity_used * $quantity;
            
            $lockedIngredient->increment('current_stock', $amountToRevert);

            DB::table('stock_movements')->insert([
                'id' => Str::uuid(),
                'restaurant_id' => $restaurantId,
                'ingredient_id' => $lockedIngredient->id,
                'user_id' => auth()->id(),
                'type' => 'in',
                'quantity' => $amountToRevert,
                'reason' => 'Order edit reversion',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
