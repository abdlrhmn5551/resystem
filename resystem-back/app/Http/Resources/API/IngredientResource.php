<?php

namespace App\Http\Resources\API;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IngredientResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'unit' => $this->unit,
            'current_stock' => $this->current_stock,
            'min_stock_level' => $this->min_stock_level,
            'quantity_used' => $this->whenPivotLoaded('product_ingredient', function () {
                return $this->pivot->quantity_used;
            }),
        ];
    }
}
