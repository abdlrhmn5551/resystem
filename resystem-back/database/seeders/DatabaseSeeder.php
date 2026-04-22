<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create a Restaurant (Branch)
        $restaurant = \App\Models\Restaurant::firstOrCreate(
            ['slug' => 'main-branch'],
            [
                'name' => 'Main Branch',
                'address' => '123 Tech Street',
                'is_active' => true,
            ]
        );

        // 2. Create Super Admin
        \App\Models\User::firstOrCreate(
            ['email' => 'admin@resystem.com'],
            [
                'name' => 'Super Admin',
                'password' => \Illuminate\Support\Facades\Hash::make('password'),
                'role' => 'super_admin',
                'restaurant_id' => $restaurant->id,
            ]
        );

        // 3. Run Product Module Seeder
        $this->call(ProductModuleSeeder::class);
    }
}
