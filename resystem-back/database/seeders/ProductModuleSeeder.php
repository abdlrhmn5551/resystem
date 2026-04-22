<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Ingredient;
use App\Models\Product;
use App\Models\Restaurant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ProductModuleSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Get or Create Main Restaurant
        $restaurant = Restaurant::where('slug', 'main-branch')->first() ?? Restaurant::create([
            'name' => 'Main Branch',
            'slug' => 'main-branch'
        ]);

        // 2. Ensure Admin User exists for this restaurant
        $admin = User::where('email', 'admin@resystem.com')->first();
        if (!$admin) {
            $admin = User::create([
                'name' => 'Super Admin',
                'email' => 'admin@resystem.com',
                'password' => Hash::make('password'),
                'restaurant_id' => $restaurant->id,
                'role' => 'super_admin',
            ]);
        }

        // 3. Create Ingredients
        $dough = Ingredient::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'name' => 'Dough'],
            ['unit' => 'kg', 'current_stock' => 50]
        );

        $cheese = Ingredient::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'name' => 'Mozzarella'],
            ['unit' => 'kg', 'current_stock' => 20]
        );

        // 4. Create Categories
        $pizzas = Category::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'pizzas'],
            ['name' => 'Pizzas']
        );

        $burgers = Category::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'burgers'],
            ['name' => 'Burgers']
        );

        $drinks = Category::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'drinks'],
            ['name' => 'Drinks']
        );

        $desserts = Category::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'desserts'],
            ['name' => 'Desserts']
        );

        // 5. Create Products
        // Pizzas
        $margherita = Product::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'margherita-pizza'],
            [
                'category_id' => $pizzas->id,
                'name' => 'Margherita Pizza',
                'description' => 'Classic pizza with tomato and mozzarella',
                'price' => 12.99,
            ]
        );

        $pepperoni = Product::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'pepperoni-pizza'],
            [
                'category_id' => $pizzas->id,
                'name' => 'Pepperoni Pizza',
                'description' => 'Spicy pepperoni with mozzarella and tomato sauce',
                'price' => 14.99,
            ]
        );

        // Burgers
        Product::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'classic-beef-burger'],
            [
                'category_id' => $burgers->id,
                'name' => 'Classic Beef Burger',
                'description' => 'Juicy beef patty with lettuce, tomato, and our secret sauce',
                'price' => 10.50,
            ]
        );

        Product::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'crispy-chicken-burger'],
            [
                'category_id' => $burgers->id,
                'name' => 'Crispy Chicken Burger',
                'description' => 'Breaded chicken breast with mayo and pickles',
                'price' => 9.50,
            ]
        );

        // Drinks
        Product::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'coca-cola'],
            [
                'category_id' => $drinks->id,
                'name' => 'Coca Cola',
                'description' => 'Refreshing soft drink',
                'price' => 2.50,
            ]
        );

        Product::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'fresh-orange-juice'],
            [
                'category_id' => $drinks->id,
                'name' => 'Fresh Orange Juice',
                'description' => '100% natural orange juice',
                'price' => 4.00,
            ]
        );

        // Desserts
        Product::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'new-york-cheesecake'],
            [
                'category_id' => $desserts->id,
                'name' => 'New York Cheesecake',
                'description' => 'Creamy cheesecake with a graham cracker crust',
                'price' => 6.50,
            ]
        );

        Product::firstOrCreate(
            ['restaurant_id' => $restaurant->id, 'slug' => 'chocolate-lava-cake'],
            [
                'category_id' => $desserts->id,
                'name' => 'Chocolate Lava Cake',
                'description' => 'Warm chocolate cake with a molten center',
                'price' => 7.50,
            ]
        );

        // Add Options for Margherita (if they don't exist)
        if ($margherita->options()->count() === 0) {
            $margherita->options()->createMany([
                ['restaurant_id' => $restaurant->id, 'name' => 'Large Size', 'price' => 3.00],
                ['restaurant_id' => $restaurant->id, 'name' => 'Extra Cheese', 'price' => 1.50],
            ]);
        }

        // Link Ingredients for Margherita (if not already attached)
        if ($margherita->ingredients()->count() === 0) {
            $margherita->ingredients()->attach([
                $dough->id => ['id' => \Illuminate\Support\Str::uuid(), 'quantity_used' => 0.25],
                $cheese->id => ['id' => \Illuminate\Support\Str::uuid(), 'quantity_used' => 0.15],
            ]);
        }
    }
}
