<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index()
    {
        return response()->json(Order::with('items')->latest()->get());
    }

    public function updateStatus(Request $request, Order $order)
    {
        $request->validate([
            'status' => 'required|in:completed,cancelled',
        ], [
            'status.in' => 'Izabrani status nije dozvoljen.',
        ]);

        if ($order->status !== 'pending') {
            return response()->json(['message' => 'Status porudžbine ne može da se promeni.'], 409);
        }

        $order->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Status porudžbine je promenjen.',
            'order' => $order,
        ]);
    }
}
