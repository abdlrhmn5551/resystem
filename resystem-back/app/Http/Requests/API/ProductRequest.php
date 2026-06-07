<?php

namespace App\Http\Requests\API;

use Illuminate\Foundation\Http\FormRequest;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'category_id' => 'required|uuid|exists:categories,id',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'image' => 'nullable|string',
            'gallery' => 'nullable|array',
            'gallery.*' => 'string',
            'is_available' => 'boolean',
            'optionGroups' => 'nullable|array',
            'optionGroups.*.name' => 'required|string',
            'optionGroups.*.required' => 'nullable|boolean',
            'optionGroups.*.multiSelect' => 'nullable|boolean',
            'optionGroups.*.options' => 'nullable|array',
            'optionGroups.*.options.*.name' => 'required|string',
            'optionGroups.*.options.*.priceModifier' => 'nullable|numeric|min:0',
            'optionGroups.*.options.*.ingredient_id' => 'nullable|uuid|exists:ingredients,id',
            'ingredients' => 'nullable|array',
            'ingredients.*.id' => 'required|uuid|exists:ingredients,id',
            'ingredients.*.quantity_used' => 'required|numeric|min:0',
        ];
    }
}
