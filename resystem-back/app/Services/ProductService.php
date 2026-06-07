<?php

namespace App\Services;

use App\Repositories\Interfaces\ProductRepositoryInterface;
use App\Repositories\Interfaces\ProductOptionRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductService
{
    protected ProductRepositoryInterface $productRepository;
    protected ProductOptionRepositoryInterface $optionRepository;

    public function __construct(
        ProductRepositoryInterface $productRepository,
        ProductOptionRepositoryInterface $optionRepository
    ) {
        $this->productRepository = $productRepository;
        $this->optionRepository = $optionRepository;
    }

    public function getAllProducts()
    {
        return $this->productRepository->paginate(1000, ['options', 'ingredients', 'images', 'category']);
    }

    public function createProduct(array $data)
    {
        return DB::transaction(function () use ($data) {
            // 1. Create Product
            if (isset($data['name'])) {
                $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);
            }

            $productData = collect($data)->except(['options', 'optionGroups', 'ingredients', 'gallery'])->toArray();
            $product = $this->productRepository->create($productData);

            // 1.5 Add Images
            if (isset($data['gallery']) && is_array($data['gallery'])) {
                foreach ($data['gallery'] as $index => $url) {
                    $product->images()->create([
                        'url' => $url,
                        'sort_order' => $index,
                    ]);
                }
            }

            // 2. Add Options
            if (isset($data['optionGroups'])) {
                foreach ($data['optionGroups'] as $group) {
                    if (isset($group['options']) && is_array($group['options'])) {
                        foreach ($group['options'] as $option) {
                            $this->optionRepository->create([
                                'product_id' => $product->id,
                                'restaurant_id' => $product->restaurant_id,
                                'group_name' => $group['name'] ?? 'Modifiers',
                                'is_required' => $group['required'] ?? false,
                                'is_multi_select' => $group['multiSelect'] ?? true,
                                'name' => $option['name'],
                                'price' => $option['priceModifier'] ?? 0,
                                'ingredient_id' => $option['ingredient_id'] ?? null,
                            ]);
                        }
                    }
                }
            }

            // 3. Add Ingredients (Pivot)
            if (isset($data['ingredients'])) {
                $syncData = [];
                foreach ($data['ingredients'] as $ingredient) {
                    $syncData[$ingredient['id']] = [
                        'id' => (string) Str::uuid(), // Custom trait would handle this normally, but for manual sync we might need it
                        'quantity_used' => $ingredient['quantity_used']
                    ];
                }
                $product->ingredients()->sync($syncData);
            }

            return $product->load(['options', 'ingredients', 'images']);
        });
    }

    public function updateProduct(string $id, array $data)
    {
        return DB::transaction(function () use ($id, $data) {
            if (isset($data['name'])) {
                $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);
            }

            $productData = collect($data)->except(['options', 'optionGroups', 'ingredients', 'gallery'])->toArray();
            $this->productRepository->update($id, $productData);
            $product = $this->productRepository->find($id);

            // Update Options
            if (isset($data['optionGroups'])) {
                $product->options()->delete();
                foreach ($data['optionGroups'] as $group) {
                    if (isset($group['options']) && is_array($group['options'])) {
                        foreach ($group['options'] as $option) {
                            $this->optionRepository->create([
                                'product_id' => $product->id,
                                'restaurant_id' => $product->restaurant_id,
                                'group_name' => $group['name'] ?? 'Modifiers',
                                'is_required' => $group['required'] ?? false,
                                'is_multi_select' => $group['multiSelect'] ?? true,
                                'name' => $option['name'],
                                'price' => $option['priceModifier'] ?? 0,
                                'ingredient_id' => $option['ingredient_id'] ?? null,
                            ]);
                        }
                    }
                }
            }

            // Update Images
            if (isset($data['gallery']) && is_array($data['gallery'])) {
                $product->images()->delete();
                foreach ($data['gallery'] as $index => $url) {
                    $product->images()->create([
                        'url' => $url,
                        'sort_order' => $index,
                    ]);
                }
            }
            // Update Ingredients
            if (isset($data['ingredients'])) {
                $syncData = [];
                foreach ($data['ingredients'] as $ingredient) {
                    $syncData[$ingredient['id']] = [
                        'id' => (string) Str::uuid(),
                        'quantity_used' => $ingredient['quantity_used']
                    ];
                }
                $product->ingredients()->sync($syncData);
            }

            return $product->load(['options', 'ingredients', 'images']);
        });
    }

    public function deleteProduct(string $id)
    {
        return $this->productRepository->delete($id);
    }

    public function getProduct(string $id)
    {
        return $this->productRepository->find($id)?->load(['options', 'ingredients', 'images']);
    }
}
