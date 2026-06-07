<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TableController extends Controller
{
    public function index(): JsonResponse
    {
        $tables = Table::where('restaurant_id', auth()->user()->restaurant_id)->get();
        return response()->json(['status' => 'success', 'data' => $tables]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'table_number' => 'required|string',
            'capacity' => 'nullable|integer',
            'location' => 'nullable|string',
            'status' => 'nullable|string|in:available,occupied,reserved,maintenance'
        ]);

        $table = Table::create(array_merge($validated, [
            'restaurant_id' => auth()->user()->restaurant_id,
            'status' => $validated['status'] ?? 'available'
        ]));

        // Generate QR Code URL path (frontend will render actual QR)
        $table->update([
            'qr_code' => "/menu/table/" . $table->table_number
        ]);

        return response()->json(['status' => 'success', 'data' => $table], 201);
    }

    public function show(string $id): JsonResponse
    {
        $table = Table::where('restaurant_id', auth()->user()->restaurant_id)->findOrFail($id);
        return response()->json(['status' => 'success', 'data' => $table]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $table = Table::where('restaurant_id', auth()->user()->restaurant_id)->findOrFail($id);

        $validated = $request->validate([
            'table_number' => 'nullable|string',
            'capacity' => 'nullable|integer',
            'location' => 'nullable|string',
            'status' => 'nullable|string|in:available,occupied,reserved,maintenance'
        ]);

        $table->update($validated);

        if (isset($validated['table_number'])) {
            $table->update([
                'qr_code' => "/menu/table/" . $table->table_number
            ]);
        }

        return response()->json(['status' => 'success', 'data' => $table]);
    }

    public function destroy(string $id): JsonResponse
    {
        $table = Table::where('restaurant_id', auth()->user()->restaurant_id)->findOrFail($id);
        $table->delete();
        return response()->json(['status' => 'success', 'message' => 'Table deleted']);
    }
}
