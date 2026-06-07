<?php

namespace App\Http\Requests\API;

use Illuminate\Foundation\Http\FormRequest;

class OrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.options' => 'nullable|array',
            'items.*.options.*.id' => 'required_with:items.*.options|exists:product_options,id',
            
            // Allow frontend to send these fields but we ignore their values entirely in OrderService
            'items.*.price' => 'nullable|numeric',
            'total_amount' => 'nullable|numeric',
            'tax_amount' => 'nullable|numeric',
            'discount_amount' => 'nullable|numeric',

            'restaurant_id' => 'nullable|exists:restaurants,id',
            'table_id' => 'nullable|exists:tables,id',
            'table_number' => 'nullable|string',
            'notes' => 'nullable|string',
            'payment_method' => 'nullable|string|in:cash,card',
            'status' => 'nullable|string',
            'source_type' => 'nullable|string|in:table_qr,pos_cashier',
        ];
    }
}
