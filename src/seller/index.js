/* =========================================================
   AISLE — SELLER MODULE BARREL EXPORTS
   Ready for coordinator route integration in App.jsx
   ========================================================= */

export { default as SellerDashboard } from './pages/SellerDashboard';
export { default as AddProduct } from './pages/AddProduct';
export { default as MyProducts } from './pages/MyProducts';
export { default as EditProduct } from './pages/EditProduct';

export { default as SellerLayout } from './components/SellerLayout';
export { default as SellerSidebar } from './components/SellerSidebar';
export { default as ProductForm } from './components/ProductForm';
export { default as SellerProductCard } from './components/SellerProductCard';
export { default as DeleteConfirmModal } from './components/DeleteConfirmModal';

export {
    SELLER_CATEGORIES,
    SELLER_PRODUCTS_EVENT,
    SELLER_PRODUCTS_STORAGE_KEY,
    SELLER_ROOMS,
    SELLER_ROUTES,
    formatSellerDate,
    formatSellerPrice
} from './utils/sellerConstants';
export { getSellerIdentity, resolveSellerId, useSellerIdentity } from './utils/sellerIdentity';
export {
    addSellerProduct,
    deleteSellerProduct,
    generateSellerProductId,
    getAllSellerProducts,
    getProductsBySeller,
    getSellerProductById,
    processProductImageFile,
    updateSellerProduct,
    validateSellerProductFields
} from './utils/sellerProductStorage';
export { useSellerProducts } from './utils/useSellerProducts';
