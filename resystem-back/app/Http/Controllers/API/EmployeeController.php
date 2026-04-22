<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\EmployeeService;
use App\Http\Requests\API\EmployeeRequest;
use App\Http\Resources\API\UserResource;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;

class EmployeeController extends Controller
{
    use ApiResponse;

    protected EmployeeService $service;

    public function __construct(EmployeeService $service)
    {
        $this->service = $service;
        $this->middleware('role:admin,super_admin')->only(['store', 'update', 'destroy']);
    }

    public function index(): JsonResponse
    {
        $employees = $this->service->getAllEmployees();
        return $this->success(UserResource::collection($employees));
    }

    public function store(EmployeeRequest $request): JsonResponse
    {
        $employee = $this->service->createEmployee($request->validated());
        return $this->success(new UserResource($employee), 'Employee created successfully', 201);
    }

    public function show(string $id): JsonResponse
    {
        $employee = $this->service->getEmployee($id);
        if (!$employee)
            return $this->error('Employee not found', 404);
        return $this->success(new UserResource($employee));
    }

    public function update(EmployeeRequest $request, string $id): JsonResponse
    {
        $employee = $this->service->updateEmployee($id, $request->validated());
        return $this->success(new UserResource($employee), 'Employee updated successfully');
    }

    public function destroy(string $id): JsonResponse
    {
        $this->service->deleteEmployee($id);
        return $this->success(null, 'Employee deleted successfully');
    }
}
