<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\ProductRequest;
use App\Http\Resources\API\ProductResource;
use App\Services\ProductService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    use ApiResponse;

    protected ProductService $service;

    public function __construct(ProductService $service)
    {
        $this->service = $service;

        // RBAC Middleware
        $this->middleware('role:admin,super_admin')->only(['store', 'update', 'destroy']);
    }

    public function index(): JsonResponse
    {
        $products = $this->service->getAllProducts();
        return $this->success(ProductResource::collection($products));
    }

    public function store(ProductRequest $request): JsonResponse
    {
        $product = $this->service->createProduct($request->validated());
        return $this->success(new ProductResource($product), 'Product created successfully', 201);
    }

    public function show(string $id): JsonResponse
    {
        $product = $this->service->getProduct($id);
        if (!$product) {
            return $this->error('Product not found', 404);
        }
        return $this->success(new ProductResource($product));
    }

    public function update(ProductRequest $request, string $id): JsonResponse
    {
        $product = $this->service->updateProduct($id, $request->validated());
        return $this->success(new ProductResource($product), 'Product updated successfully');
    }

    public function destroy(string $id): JsonResponse
    {
        $deleted = $this->service->deleteProduct($id);
        if (!$deleted) {
            return $this->error('Product not found', 404);
        }
        return $this->success(null, 'Product deleted successfully');
    }

    public function uploadImage(\Illuminate\Http\Request $request): JsonResponse
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $url = \Illuminate\Support\Facades\Storage::url($path);
            return $this->success(['url' => $url], 'Image uploaded successfully');
        }

        return $this->error('No image provided', 400);
    }
}
