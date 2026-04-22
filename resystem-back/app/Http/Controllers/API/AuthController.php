<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\Auth\LoginRequest;
use App\Http\Requests\API\Auth\RegisterRequest;
use App\Models\Restaurant;
use App\Models\User;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

use App\Repositories\Interfaces\UserRepositoryInterface;
use App\Repositories\Interfaces\RestaurantRepositoryInterface;

class AuthController extends Controller
{
    use ApiResponse;

    protected UserRepositoryInterface $userRepository;
    protected RestaurantRepositoryInterface $restaurantRepository;

    public function __construct(
        UserRepositoryInterface $userRepository,
        RestaurantRepositoryInterface $restaurantRepository
    ) {
        $this->userRepository = $userRepository;
        $this->restaurantRepository = $restaurantRepository;
    }

    public function register(RegisterRequest $request): JsonResponse
    {
        try {
            \Log::info('Registration attempt:', $request->all());

            // Create Restaurant
            $restaurant = $this->restaurantRepository->create([
                'name' => $request->restaurant_name,
                'slug' => Str::slug($request->restaurant_name) . '-' . Str::random(5),
            ]);

            \Log::info('Restaurant created:', ['id' => $restaurant->id]);

            // Create Admin User
            $user = $this->userRepository->create([
                'name' => $request->name ?: $request->restaurant_name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'restaurant_id' => $restaurant->id,
                'role' => 'admin',
                'status' => 'active',
            ]);

            \Log::info('User created:', ['id' => $user->id]);

            $token = $user->createToken('auth_token')->plainTextToken;

            return $this->success([
                'user' => $user,
                'token' => $token,
            ], 'User registered successfully', 201);
        } catch (\Exception $e) {
            \Log::error('Registration failed: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);
            return $this->error('Registration failed: ' . $e->getMessage(), 500);
        }
    }

    public function login(LoginRequest $request): JsonResponse
    {
        if (!Auth::attempt($request->only('email', 'password'))) {
            return $this->error('Invalid login credentials', 401);
        }

        $user = $this->userRepository->findByEmail($request->email);
        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->success([
            'user' => $user,
            'token' => $token,
        ], 'Logged in successfully');
    }

    public function posLogin(\Illuminate\Http\Request $request): JsonResponse
    {
        $request->validate([
            'pin' => 'required|string|size:4',
        ]);

        $user = $this->userRepository->findByPin($request->pin);

        if (!$user) {
            return $this->error('Invalid PIN', 401);
        }

        if ($user->status !== 'active') {
            return $this->error('User account is inactive', 403);
        }

        $token = $user->createToken('pos_token')->plainTextToken;

        return $this->success([
            'user' => $user,
            'token' => $token,
        ], 'POS Login successful');
    }

    public function logout(): JsonResponse
    {
        auth()->user()->tokens()->delete();
        return $this->success(null, 'Logged out successfully');
    }

    public function me(): JsonResponse
    {
        return $this->success(auth()->user());
    }
}