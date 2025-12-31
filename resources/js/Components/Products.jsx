import { useState, useEffect } from 'react';
import axios from 'axios';
import PrimaryButton from './PrimaryButton';

export default function Products({ onAddToCart }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState({});

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await axios.get('/api/products');
            setProducts(response.data);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-8">Loading products...</div>;
    }

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
                <div
                    key={product.id}
                    className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg"
                >
                    <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {product.name}
                        </h3>
                        <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                            ${parseFloat(product.price).toFixed(2)}
                        </p>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            Stock: {product.stock_quantity}
                        </p>
                        {product.stock_quantity > 0 ? (
                            <PrimaryButton
                                className="mt-4"
                                onClick={async () => {
                                    setAddingToCart(prev => ({ ...prev, [product.id]: true }));
                                    try {
                                        await onAddToCart(product.id);
                                    } finally {
                                        setAddingToCart(prev => ({ ...prev, [product.id]: false }));
                                    }
                                }}
                                disabled={addingToCart[product.id]}
                            >
                                {addingToCart[product.id] ? 'Adding...' : 'Add to Cart'}
                            </PrimaryButton>
                        ) : (
                            <p className="mt-4 text-sm text-red-600 dark:text-red-400">
                                Out of Stock
                            </p>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

