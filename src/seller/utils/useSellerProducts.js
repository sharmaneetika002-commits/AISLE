import { useCallback, useEffect, useState } from 'react';
import {
    SELLER_PRODUCTS_EVENT,
    SELLER_PRODUCTS_STORAGE_KEY
} from './sellerConstants.js';
import { getProductsBySeller } from './sellerProductStorage.js';

/**
 * Subscribes to the logged-in seller's products in localStorage and stays
 * synchronized across in-tab updates and cross-tab storage events.
 */
export function useSellerProducts(sellerId) {
    const [products, setProducts] = useState(() => getProductsBySeller(sellerId));

    const refreshProducts = useCallback(() => {
        setProducts(getProductsBySeller(sellerId));
    }, [sellerId]);

    useEffect(() => {
        refreshProducts();

        const handleStorage = (event) => {
            if (!event || !event.key || event.key === SELLER_PRODUCTS_STORAGE_KEY) {
                refreshProducts();
            }
        };

        const handleLocalEvent = () => {
            refreshProducts();
        };

        window.addEventListener('storage', handleStorage);
        window.addEventListener(SELLER_PRODUCTS_EVENT, handleLocalEvent);

        return () => {
            window.removeEventListener('storage', handleStorage);
            window.removeEventListener(SELLER_PRODUCTS_EVENT, handleLocalEvent);
        };
    }, [refreshProducts]);

    return {
        products,
        refreshProducts
    };
}
