<?php

namespace App\Repositories\Interfaces;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

interface BaseRepositoryInterface
{
    public function all(): Collection;

    public function find(string|int $id): ?Model;

    public function create(array $attributes): Model;

    public function update(string|int $id, array $attributes): ?Model;

    public function delete(string|int $id): bool;

    public function paginate(int $perPage = 15, array $relations = []);
}
