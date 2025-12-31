<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create admin user
        User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
        ]);

        // Create test user
        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => Hash::make('password'),
        ]);

        // Create sample products
        Product::create([
            'name' => 'Laptop',
            'price' => 999.99,
            'stock_quantity' => 15,
        ]);

        Product::create([
            'name' => 'Smartphone',
            'price' => 699.99,
            'stock_quantity' => 8,
        ]);

        Product::create([
            'name' => 'Headphones',
            'price' => 149.99,
            'stock_quantity' => 25,
        ]);

        Product::create([
            'name' => 'Keyboard',
            'price' => 79.99,
            'stock_quantity' => 5,
        ]);

        Product::create([
            'name' => 'Mouse',
            'price' => 29.99,
            'stock_quantity' => 30,
        ]);
    }
}
