<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\OrderRequest;
use App\Http\Resources\API\OrderResource;
use App\Repositories\Interfaces\OrderRepositoryInterface;
use App\Services\OrderService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    use ApiResponse;

    protected $orderRepository;
    protected $orderService;

    public function __construct(
        OrderRepositoryInterface $orderRepository,
        OrderService $orderService
    ) {
        $this->orderRepository = $orderRepository;
        $this->orderService = $orderService;
        $this->middleware('throttle:checkout')->only('store');
        $this->middleware('role:super_admin,admin,cashier')->only(['index', 'show', 'updateStatus']);
    }

    public function index(Request $request): JsonResponse
    {
        $orders = $this->orderRepository->getLatestOrders($request->get('per_page', 15));
        return $this->success(OrderResource::collection($orders));
    }

    public function store(OrderRequest $request): JsonResponse
    {
        try {
            $order = $this->orderService->createOrder($request->validated());
            return $this->success(new OrderResource($order), 'Order created successfully', 201);
        } catch (\Exception $e) {
            return $this->error('Failed to create order: ' . $e->getMessage(), 500);
        }
    }

    public function show(string $id): JsonResponse
    {
        $order = $this->orderRepository->findById($id, ['items.product', 'user', 'table']);
        return $this->success(new OrderResource($order));
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|string|in:pending,preparing,ready,served,completed,cancelled'
        ]);

        $order = $this->orderService->updateStatus($id, $request->status);
        return $this->success(new OrderResource($order), 'Order status updated');
    }

    public function pendingOrders(Request $request): JsonResponse
    {
        $orders = \App\Models\Order::with(['items.product', 'table'])
            ->where('restaurant_id', auth()->user()->restaurant_id)
            ->where('status', 'pending')
            ->orderBy('created_at', 'asc')
            ->get();
        return $this->success(OrderResource::collection($orders));
    }

    public function acceptOrder(string $id): JsonResponse
    {
        $order = $this->orderService->updateStatus($id, 'accepted');
        event(new \App\Events\OrderAccepted($order));
        return $this->success(new OrderResource($order), 'Order accepted');
    }

    public function rejectOrder(string $id): JsonResponse
    {
        $order = $this->orderService->updateStatus($id, 'rejected');
        event(new \App\Events\OrderRejected($order));
        return $this->success(new OrderResource($order), 'Order rejected');
    }

    public function update(OrderRequest $request, string $id): JsonResponse
    {
        $order = \App\Models\Order::findOrFail($id);
        
        if ($order->editable_until && now()->greaterThan($order->editable_until)) {
            return $this->error('Order can no longer be edited', 403);
        }

        // Simplistic update for demonstration. A full update would recreate order items.
        $order->update($request->only(['notes', 'type', 'table_number']));
        
        return $this->success(new OrderResource($order), 'Order updated successfully');
    }

    public function destroy(string $id): JsonResponse
    {
        $order = \App\Models\Order::findOrFail($id);
        
        if ($order->editable_until && now()->greaterThan($order->editable_until)) {
            return $this->error('Order can no longer be deleted', 403);
        }

        $order->delete();
        return $this->success(null, 'Order deleted successfully');
    }
}
