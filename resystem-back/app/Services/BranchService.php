<?php

namespace App\Services;

use App\Repositories\Interfaces\RestaurantRepositoryInterface;
use Illuminate\Support\Str;

class BranchService
{
    protected RestaurantRepositoryInterface $restaurantRepository;

    public function __construct(RestaurantRepositoryInterface $restaurantRepository)
    {
        $this->restaurantRepository = $restaurantRepository;
    }

    public function getAllBranches()
    {
        // For super_admin, we might want to skip the multi-tenant filter if added to Restaurant model
        return $this->restaurantRepository->paginate();
    }

    public function createBranch(array $data)
    {
        if (isset($data['name']) && !isset($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }
        return $this->restaurantRepository->create($data);
    }

    public function updateBranch(string $id, array $data)
    {
        if (isset($data['name'])) {
            $data['slug'] = Str::slug($data['name']);
        }
        $this->restaurantRepository->update($id, $data);
        return $this->restaurantRepository->find($id);
    }

    public function deleteBranch(string $id)
    {
        return $this->restaurantRepository->delete($id);
    }

    public function getBranch(string $id)
    {
        return $this->restaurantRepository->find($id);
    }
}
