<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CartController extends Controller
{
    /**
     * Get the authenticated user's cart items.
     */
    public function index(Request $request)
    {
        try {
            $userId = Auth::id();
            $user = Auth::user();

            $debug = [
                'user_id' => $userId,
                'user_email' => $user?->email ?? 'null',
                'session_id' => session()->getId(),
                'auth_check' => Auth::check(),
                'session_data' => array_keys(session()->all()),
                'request_cookies_keys' => array_keys($request->cookies->all()),
            ];

            $responseData = [
                'items' => [],
                'count' => 0,
                'debug' => $debug,
                'test' => 'NEW_CODE_RUNNING_V2',
                'timestamp' => now()->toIso8601String()
            ];

            if (!$userId) {
                $responseData['error'] = 'Unauthenticated';
                $responseData['message'] = 'Please log in to view your cart';
                return response()->json($responseData);
            }

            $cartItems = CartItem::where('user_id', $userId)
                ->with('product')
                ->get();

            $responseData['items'] = $cartItems->toArray();
            $responseData['count'] = $cartItems->count();

            return response()->json($responseData);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Exception occurred',
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'test' => 'EXCEPTION_CAUGHT'
            ], 500);
        }
    }

    /**
     * Add a product to the cart.
     */
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $product = Product::findOrFail($request->product_id);

        // Check if item already exists in cart
        $existingCartItem = CartItem::where('user_id', Auth::id())
            ->where('product_id', $request->product_id)
            ->first();

        if ($existingCartItem) {
            // If item exists, increment quantity
            $newQuantity = $existingCartItem->quantity + $request->quantity;

            if ($product->stock_quantity < $newQuantity) {
                return response()->json([
                    'message' => 'Insufficient stock available. You already have ' . $existingCartItem->quantity . ' in your cart.'
                ], 400);
            }

            $existingCartItem->update(['quantity' => $newQuantity]);
            $existingCartItem->load('product');

            return response()->json($existingCartItem, 200);
        }

        // If item doesn't exist, check stock for new item
        if ($product->stock_quantity < $request->quantity) {
            return response()->json([
                'message' => 'Insufficient stock available.'
            ], 400);
        }

        // Create new cart item
        $cartItem = CartItem::create([
            'user_id' => Auth::id(),
            'product_id' => $request->product_id,
            'quantity' => $request->quantity,
        ]);

        $cartItem->load('product');

        return response()->json($cartItem, 201);
    }

    /**
     * Update the quantity of a cart item.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $cartItem = CartItem::where('user_id', Auth::id())
            ->findOrFail($id);

        $product = $cartItem->product;

        if ($product->stock_quantity < $request->quantity) {
            return response()->json([
                'message' => 'Insufficient stock available.'
            ], 400);
        }

        $cartItem->update(['quantity' => $request->quantity]);
        $cartItem->load('product');

        return response()->json($cartItem);
    }

    /**
     * Remove an item from the cart.
     */
    public function destroy(string $id)
    {
        $cartItem = CartItem::where('user_id', Auth::id())
            ->findOrFail($id);

        $cartItem->delete();

        return response()->json(['message' => 'Item removed from cart']);
    }
}
