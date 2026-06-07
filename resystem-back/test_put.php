<?php
$ch = curl_init('http://localhost:8000/api/guest/orders/99522048-e5a2-42f5-b800-806559c25f9b');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "PUT");
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json', 'Accept: application/json'));
$data = [
    'type' => 'dine_in',
    'restaurant_id' => '1',
    'total_amount' => 10,
    'tax_amount' => 1.5,
    'items' => [
        [
            'product_id' => '1',
            'quantity' => 3,
            'price' => 10,
        ]
    ]
];
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
$response = curl_exec($ch);
echo "Response: " . $response . "\n";
echo "HTTP Code: " . curl_getinfo($ch, CURLINFO_HTTP_CODE) . "\n";
