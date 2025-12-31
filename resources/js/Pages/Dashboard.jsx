import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import Products from '@/Components/Products';
import Cart from '@/Components/Cart';
import axios from 'axios';

export default function Dashboard() {
    const [cartUpdated, setCartUpdated] = useState(0);

    const handleAddToCart = async (productId) => {
        try {
            console.log('Adding product to cart:', productId);
            console.log('Cookies:', document.cookie);
            const response = await axios.post('/api/cart', {
                product_id: productId,
                quantity: 1,
            }, {
                withCredentials: true,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                }
            });

            console.log('Add to cart response:', response.data);
            console.log('Response headers:', response.headers);

            // Show success feedback
            const product = response.data.product;
            const message = document.createElement('div');
            message.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
            message.textContent = `✓ Added ${product.name} to cart!`;
            document.body.appendChild(message);
            setTimeout(() => {
                message.remove();
            }, 3000);

            // Force cart refresh - increment trigger to force re-render
            // Add a small delay to ensure the database transaction is committed
            setTimeout(() => {
                setCartUpdated((prev) => prev + 1);
            }, 300);
        } catch (error) {
            console.error('Error adding to cart:', error);
            const errorMessage = error.response?.data?.message || 'Error adding item to cart';
            alert(errorMessage);
        }
    };

    const handleCheckout = () => {
        setCartUpdated((prev) => prev + 1);
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Shopping Cart
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                                Products
                            </h2>
                            <Products onAddToCart={handleAddToCart} />
                        </div>
                        <div>
                            <Cart refreshTrigger={cartUpdated} onCheckout={handleCheckout} />
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
