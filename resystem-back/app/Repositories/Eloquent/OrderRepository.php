<?php

namespace App\Repositories\Eloquent;

use App\Models\Order;
use App\Repositories\Interfaces\OrderRepositoryInterface;

class OrderRepository extends BaseRepository implements OrderRepositoryInterface
{
    public function __construct(Order $model)
    {
        parent::__construct($model);
    }

    public function getLatestOrders(int $perPage = 15)
    {
        return $this->model->with(['items.product', 'user', 'table'])
            ->latest()
            ->paginate($perPage);
    }
}
