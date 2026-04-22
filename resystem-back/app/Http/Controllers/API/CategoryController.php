<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\CategoryRequest;
use App\Http\Resources\API\CategoryResource;
use App\Services\CategoryService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    use ApiResponse;

    protected CategoryService $service;

    public function __construct(CategoryService $service)
    {
        $this->service = $service;
    }

    public function index(): JsonResponse
    {
        $categories = $this->service->getAllCategories();
        return $this->success(CategoryResource::collection($categories));
    }

    public function store(CategoryRequest $request): JsonResponse
    {
        $category = $this->service->createCategory($request->validated());
        return $this->success(new CategoryResource($category), 'Category created successfully', 201);
    }

    public function show(string $id): JsonResponse
    {
        $category = $this->service->getCategory($id);
        if (!$category) {
            return $this->error('Category not found', 404);
        }
        return $this->success(new CategoryResource($category));
    }

    public function update(CategoryRequest $request, string $id): JsonResponse
    {
        $updated = $this->service->updateCategory($id, $request->validated());
        if (!$updated) {
            return $this->error('Category not found', 404);
        }
        $category = $this->service->getCategory($id);
        return $this->success(new CategoryResource($category), 'Category updated successfully');
    }

    public function destroy(string $id): JsonResponse
    {
        $deleted = $this->service->deleteCategory($id);
        if (!$deleted) {
            return $this->error('Category not found', 404);
        }
        return $this->success(null, 'Category deleted successfully');
    }
}
