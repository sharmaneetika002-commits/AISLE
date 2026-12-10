/* =========================================================
   AISLE — SELLER MODULE CONSTANTS & FORMATTERS
   ========================================================= */

export const SELLER_PRODUCTS_STORAGE_KEY = 'aisle_seller_products';
export const SELLER_PRODUCTS_EVENT = 'aisleSellerProductsUpdated';

export const SELLER_CATEGORIES = [
    'Sofa',
    'Chair',
    'Table',
    'Bed',
    'Storage',
    'Lighting',
    'Decor',
    'Other'
];

export const SELLER_ROOMS = [
    'Living Room',
    'Bedroom',
    'Dining Room',
    'Office',
    'Outdoor',
    'Other'
];

export const SELLER_ROUTES = {
    DASHBOARD: '/seller/dashboard',
    ADD_PRODUCT: '/seller/add-product',
    MY_PRODUCTS: '/seller/products',
    EDIT_PRODUCT: '/seller/edit-product'
};

export const MAX_RAW_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB upload ceiling before optimization
export const TARGET_IMAGE_MAX_DIMENSION = 960;

/**
 * Formats a numeric price using AISLE's INR currency convention.
 */
export function formatSellerPrice(price) {
    const amount = Number(price);
    if (!Number.isFinite(amount)) return '₹0';
    return '₹' + amount.toLocaleString('en-IN');
}

/**
 * Formats an ISO timestamp into a concise, readable date string.
 */
export function formatSellerDate(isoString) {
    if (!isoString) return '—';
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return '—';
    return parsed.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}
