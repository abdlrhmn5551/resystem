<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('restaurant.{restaurantId}', function ($user, $restaurantId) {
    // Only allow users that belong to this restaurant
    return $user->restaurant_id === $restaurantId;
});
