<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait MultiTenant
{
    protected static function bootMultiTenant()
    {
        static::creating(function ($model) {
            if (auth()->check()) {
                $model->restaurant_id = auth()->user()->restaurant_id;
            }
        });

        static::addGlobalScope('restaurant', function (Builder $builder) {
            if (auth()->check()) {
                $builder->where('restaurant_id', auth()->user()->restaurant_id);
            }
        });
    }
}
