<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\BranchService;
use App\Http\Requests\API\BranchRequest;
use App\Http\Resources\API\RestaurantResource;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

class BranchController extends Controller
{
    use ApiResponse;

    protected BranchService $service;

    public function __construct(BranchService $service)
    {
        $this->service = $service;
        // Branches should only be manageable by super_admin
        $this->middleware('role:super_admin')->only(['store', 'update', 'destroy']);
    }

    public function index(): JsonResponse
    {
        $branches = $this->service->getAllBranches();
        return $this->success(RestaurantResource::collection($branches));
    }

    public function store(BranchRequest $request): JsonResponse
    {
        $branch = $this->service->createBranch($request->validated());
        return $this->success(new RestaurantResource($branch), 'Branch created successfully', 201);
    }

    public function show(string $id): JsonResponse
    {
        $branch = $this->service->getBranch($id);
        if (!$branch)
            return $this->error('Branch not found', 404);
        return $this->success(new RestaurantResource($branch));
    }

    public function update(BranchRequest $request, string $id): JsonResponse
    {
        $branch = $this->service->updateBranch($id, $request->validated());
        return $this->success(new RestaurantResource($branch), 'Branch updated successfully');
    }

    public function destroy(string $id): JsonResponse
    {
        $this->service->deleteBranch($id);
        return $this->success(null, 'Branch deleted successfully');
    }
}
