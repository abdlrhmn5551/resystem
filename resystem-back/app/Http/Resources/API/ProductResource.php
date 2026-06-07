<?php

namespace App\Http\Resources\API;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $imageUrl = $this->image;
        if ($imageUrl) {
            if (str_starts_with($imageUrl, 'http://localhost') || str_starts_with($imageUrl, 'http://127.0.0.1')) {
                $path = parse_url($imageUrl, PHP_URL_PATH);
                $imageUrl = request()->getSchemeAndHttpHost() . $path;
            } elseif (!str_starts_with($imageUrl, 'http') && !str_starts_with($imageUrl, 'data:')) {
                $imageUrl = request()->getSchemeAndHttpHost() . (str_starts_with($imageUrl, '/') ? '' : '/') . $imageUrl;
            }
        }

        return [
            'id' => $this->id,
            'restaurant_id' => $this->restaurant_id,
            'category_id' => $this->category_id,
            'category' => $this->category?->name,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'price' => $this->price,
            'image' => $imageUrl,
            'gallery' => $this->images->pluck('url')->map(function($url) {
                if (str_starts_with($url, 'http://localhost') || str_starts_with($url, 'http://127.0.0.1')) {
                    $path = parse_url($url, PHP_URL_PATH);
                    return request()->getSchemeAndHttpHost() . $path;
                } elseif (!str_starts_with($url, 'http') && !str_starts_with($url, 'data:')) {
                    return request()->getSchemeAndHttpHost() . (str_starts_with($url, '/') ? '' : '/') . $url;
                }
                return $url;
            }),
            'is_available' => $this->is_available,
            'status' => $this->is_available ? 'active' : 'inactive',
            'stock' => 99, // default placeholder
            'optionGroups' => $this->whenLoaded('options', function() {
                return $this->options->groupBy('group_name')->map(function($options, $groupName) {
                    $first = $options->first();
                    return [
                        'id' => \Illuminate\Support\Str::slug($groupName),
                        'name' => $groupName,
                        'required' => (bool) $first->is_required,
                        'multiSelect' => (bool) $first->is_multi_select,
                        'options' => $options->map(fn($opt) => [
                            'id' => $opt->id,
                            'name' => $opt->name,
                            'priceModifier' => (float) $opt->price,
                            'ingredient_id' => $opt->ingredient_id
                        ])->values()->toArray(),
                    ];
                })->values()->toArray();
            }),
            'ingredients' => IngredientResource::collection($this->whenLoaded('ingredients')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
