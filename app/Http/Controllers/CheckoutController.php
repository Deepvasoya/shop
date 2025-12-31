<?php

namespace App\Http\Controllers;

use App\Jobs\CheckLowStock;
use App\Models\CartItem;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CheckoutController extends Controller
{
    /**
     * Process checkout and create sales records.
     */
    public function store(Request $request)
    {
        $cartItems = CartItem::where('user_id', Auth::id())
            ->with('product')
            ->get();

        if ($cartItems->isEmpty()) {
            return response()->json([
                'message' => 'Cart is empty.'
            ], 400);
        }

        DB::beginTransaction();

        try {
            $sales = [];

            foreach ($cartItems as $cartItem) {
                $product = $cartItem->product;

                if ($product->stock_quantity < $cartItem->quantity) {
                    DB::rollBack();
                    return response()->json([
                        'message' => "Insufficient stock for {$product->name}."
                    ], 400);
                }

                $total = $product->price * $cartItem->quantity;

                $sale = Sale::create([
                    'product_id' => $product->id,
                    'user_id' => Auth::id(),
                    'quantity' => $cartItem->quantity,
                    'price' => $product->price,
                    'total' => $total,
                ]);

                $product->decrement('stock_quantity', $cartItem->quantity);

                // Check if product is low stock after sale
                if ($product->fresh()->isLowStock()) {
                    CheckLowStock::dispatch($product);
                }

                $sales[] = $sale;
                $cartItem->delete();
            }

            DB::commit();

            return response()->json([
                'message' => 'Checkout successful.',
                'sales' => $sales,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Checkout failed. Please try again.'
            ], 500);
        }
    }
}
