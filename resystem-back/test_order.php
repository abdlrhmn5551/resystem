<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$orderService = app(\App\Services\OrderService::class);
$orderData = [
    'type' => 'dine_in',
    'restaurant_id' => '1',
    'total_amount' => 10,
    'tax_amount' => 1.5,
    'items' => [
        [
            'product_id' => \App\Models\Product::first()->id,
            'quantity' => 1,
            'price' => 10,
        ]
    ]
];
$order = $orderService->createOrder($orderData);
echo "Created Order: " . $order->id . "\n";

$updateData = $orderData;
$updateData['items'][0]['quantity'] = 2;

try {
    $updated = $orderService->updateOrder($order->id, $updateData);
    echo "Updated Order: " . $updated->id . " Total: " . $updated->total_price . "\n";
} catch (\Exception $e) {
    echo "Error updating: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString();
}
