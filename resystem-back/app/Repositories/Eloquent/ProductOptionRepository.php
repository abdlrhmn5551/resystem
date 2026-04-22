<?php

namespace App\Repositories\Eloquent;

use App\Models\ProductOption;
use App\Repositories\Interfaces\ProductOptionRepositoryInterface;

class ProductOptionRepository extends BaseRepository implements ProductOptionRepositoryInterface
{
    public function __construct(ProductOption $model)
    {
        parent::__construct($model);
    }
}
