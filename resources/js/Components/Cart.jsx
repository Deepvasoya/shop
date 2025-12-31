import { useState, useEffect } from 'react';
import axios from 'axios';
import PrimaryButton from './PrimaryButton';
import DangerButton from './DangerButton';

export default function Cart({ onCheckout, refreshTrigger }) {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCart = async () => {
        setLoading(true);
        try {
            console.log('Fetching cart...');
            console.log('Cookies:', document.cookie);
            const response = await axios.get('/api/cart', {
                withCredentials: true,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json',
                }
            });
            console.log('Cart response full:', response);
            console.log('Cart response data:', response.data);
            console.log('Cart response status:', response.status);
            console.log('Is array?', Array.isArray(response.data));
            console.log('Has items?', response.data?.items);
            console.log('Has debug?', response.data?.debug);

            // Handle both old format (array) and new format (object with items)
            let items = [];
            if (Array.isArray(response.data)) {
                // Old format - direct array (this means Auth::id() was null)
                items = response.data;
                console.warn('Got empty array - Auth::id() is likely null');
                console.warn('This means the session is not being sent with the request');
            } else if (response.data?.items) {
                // New format - object with items
                items = response.data.items;
                console.log('Using new format (object with items)');
                if (response.data.debug) {
                    console.log('Debug info:', response.data.debug);
                    if (!response.data.debug.user_id) {
                        console.error('WARNING: user_id is null in debug info!');
                    }
                }
            } else if (response.data?.error) {
                console.error('Error in response:', response.data.error);
                console.error('Debug info:', response.data.debug);
                if (response.data.debug && !response.data.debug.user_id) {
                    alert('Session expired. Please refresh the page and log in again.');
                }
            } else {
                console.warn('Unexpected response format:', response.data);
            }

            setCartItems(Array.isArray(items) ? items : []);
        } catch (error) {
            console.error('Error fetching cart:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);
            if (error.response?.status === 401) {
                console.error('Unauthenticated - session may have expired');
                console.error('Debug info:', error.response?.data?.debug);
                alert('Your session has expired. Please refresh the page and log in again.');
            }
            setCartItems([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, [refreshTrigger]);

    const updateQuantity = async (itemId, newQuantity) => {
        if (newQuantity < 1) {
            removeItem(itemId);
            return;
        }

        try {
            await axios.put(`/api/cart/${itemId}`, { quantity: newQuantity });
            fetchCart();
        } catch (error) {
            console.error('Error updating cart:', error);
            alert(error.response?.data?.message || 'Error updating cart item');
        }
    };

    const removeItem = async (itemId) => {
        try {
            await axios.delete(`/api/cart/${itemId}`);
            fetchCart();
        } catch (error) {
            console.error('Error removing item:', error);
        }
    };

    const handleCheckout = async () => {
        try {
            await axios.post('/api/checkout');
            alert('Checkout successful!');
            fetchCart();
            if (onCheckout) {
                onCheckout();
            }
        } catch (error) {
            console.error('Error during checkout:', error);
            alert(error.response?.data?.message || 'Error during checkout');
        }
    };

    if (loading) {
        return <div className="text-center py-8">Loading cart...</div>;
    }

    const total = cartItems.reduce((sum, item) => {
        return sum + parseFloat(item.product.price) * item.quantity;
    }, 0);

    if (cartItems.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                <div className="flex items-center justify-between">
                    <p className="text-gray-600 dark:text-gray-400">Your cart is empty.</p>
                    <button
                        onClick={fetchCart}
                        className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                        Refresh
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
            <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                        Shopping Cart
                    </h2>
                    <button
                        onClick={fetchCart}
                        className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                        title="Refresh cart"
                    >
                        ↻ Refresh
                    </button>
                </div>
                <div className="space-y-4">
                    {cartItems.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-4"
                        >
                            <div className="flex-1">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                    {item.product.name}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    ${parseFloat(item.product.price).toFixed(2)} each
                                </p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                        className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded text-gray-900 dark:text-gray-100"
                                    >
                                        -
                                    </button>
                                    <span className="w-12 text-center text-gray-900 dark:text-gray-100">
                                        {item.quantity}
                                    </span>
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                        className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded text-gray-900 dark:text-gray-100"
                                    >
                                        +
                                    </button>
                                </div>
                                <p className="w-24 text-right font-medium text-gray-900 dark:text-gray-100">
                                    ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                                </p>
                                <DangerButton
                                    onClick={() => removeItem(item.id)}
                                    className="ml-4"
                                >
                                    Remove
                                </DangerButton>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Total:
                        </span>
                        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                            ${total.toFixed(2)}
                        </span>
                    </div>
                    <PrimaryButton onClick={handleCheckout} className="w-full">
                        Checkout
                    </PrimaryButton>
                </div>
            </div>
        </div>
    );
}

