<?php

namespace App\Services;

use App\Repositories\Interfaces\CategoryRepositoryInterface;
use Illuminate\Support\Str;

class CategoryService
{
    protected CategoryRepositoryInterface $repository;

    public function __construct(CategoryRepositoryInterface $repository)
    {
        $this->repository = $repository;
    }

    public function getAllCategories()
    {
        return $this->repository->paginate();
    }

    public function createCategory(array $data)
    {
        if (isset($data['name'])) {
            $data['slug'] = Str::slug($data['name']);
        }
        return $this->repository->create($data);
    }

    public function updateCategory(string $id, array $data)
    {
        if (isset($data['name'])) {
            $data['slug'] = Str::slug($data['name']);
        }
        return $this->repository->update($id, $data);
    }

    public function deleteCategory(string $id)
    {
        return $this->repository->delete($id);
    }

    public function getCategory(string $id)
    {
        return $this->repository->find($id);
    }
}
