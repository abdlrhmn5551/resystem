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
        return $this->productRepository->paginate();
    }

    public function createProduct(array $data)
    {
        return DB::transaction(function () use ($data) {
            // 1. Create Product
            if (isset($data['name'])) {
                $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);
            }

            $productData = collect($data)->except(['options', 'ingredients'])->toArray();
            $product = $this->productRepository->create($productData);

            // 2. Add Options
            if (isset($data['options'])) {
                foreach ($data['options'] as $option) {
                    $this->optionRepository->create([
                        'product_id' => $product->id,
                        'restaurant_id' => $product->restaurant_id,
                        'name' => $option['name'],
                        'price' => $option['price'] ?? 0,
                    ]);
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

            return $product->load(['options', 'ingredients']);
        });
    }

    public function updateProduct(string $id, array $data)
    {
        return DB::transaction(function () use ($id, $data) {
            if (isset($data['name'])) {
                $data['slug'] = Str::slug($data['name']) . '-' . Str::random(5);
            }

            $productData = collect($data)->except(['options', 'ingredients'])->toArray();
            $this->productRepository->update($id, $productData);
            $product = $this->productRepository->find($id);

            // Update Options (Simpler approach: clear and re-add or sync)
            if (isset($data['options'])) {
                $product->options()->delete();
                foreach ($data['options'] as $option) {
                    $this->optionRepository->create([
                        'product_id' => $product->id,
                        'restaurant_id' => $product->restaurant_id,
                        'name' => $option['name'],
                        'price' => $option['price'] ?? 0,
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

            return $product->load(['options', 'ingredients']);
        });
    }

    public function deleteProduct(string $id)
    {
        return $this->productRepository->delete($id);
    }

    public function getProduct(string $id)
    {
        return $this->productRepository->find($id)?->load(['options', 'ingredients']);
    }
}
