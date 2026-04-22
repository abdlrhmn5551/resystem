<?php

namespace App\Services;

use App\Repositories\Interfaces\UserRepositoryInterface;
use Illuminate\Support\Facades\Hash;

class EmployeeService
{
    protected UserRepositoryInterface $userRepository;

    public function __construct(UserRepositoryInterface $userRepository)
    {
        $this->userRepository = $userRepository;
    }

    public function getAllEmployees()
    {
        return $this->userRepository->paginate();
    }

    public function createEmployee(array $data)
    {
        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }
        return $this->userRepository->create($data);
    }

    public function updateEmployee(string $id, array $data)
    {
        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }
        $this->userRepository->update($id, $data);
        return $this->userRepository->find($id);
    }

    public function deleteEmployee(string $id)
    {
        return $this->userRepository->delete($id);
    }

    public function getEmployee(string $id)
    {
        return $this->userRepository->find($id);
    }
}
