import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import SellerLayout from '../components/SellerLayout';
import SellerProductCard from '../components/SellerProductCard';
import {
    SELLER_CATEGORIES,
    SELLER_ROUTES
} from '../utils/sellerConstants';
import { useSellerIdentity } from '../utils/sellerIdentity';
import { deleteSellerProduct } from '../utils/sellerProductStorage';
import { useSellerProducts } from '../utils/useSellerProducts';
import '../styles/seller-products.css';

export default function MyProducts() {
    const location = useLocation();
    const toast = useToast();
    const sellerIdentity = useSellerIdentity();
    const { products } = useSellerProducts(sellerIdentity.sellerId);

    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [stockFilter, setStockFilter] = useState('all');
    const [productToDelete, setProductToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [statusBanner, setStatusBanner] = useState(() => location.state?.statusMessage || '');
    const [errorBanner, setErrorBanner] = useState('');

    useEffect(() => {
        if (location.state?.statusMessage) {
            setStatusBanner(location.state.statusMessage);
        }
    }, [location.state]);

    const filteredProducts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return products.filter((product) => {
            if (query && !product.name.toLowerCase().includes(query)) {
                return false;
            }

            if (categoryFilter !== 'all' && product.category !== categoryFilter) {
                return false;
            }

            const stock = Number(product.stock) || 0;
            if (stockFilter === 'in-stock' && stock <= 0) {
                return false;
            }
            if (stockFilter === 'out-of-stock' && stock !== 0) {
                return false;
            }

            return true;
        });
    }, [products, searchQuery, categoryFilter, stockFilter]);

    const hasActiveFilters =
        searchQuery.trim() !== '' || categoryFilter !== 'all' || stockFilter !== 'all';

    const handleResetFilters = () => {
        setSearchQuery('');
        setCategoryFilter('all');
        setStockFilter('all');
    };

    const handleConfirmDelete = () => {
        if (!productToDelete || !sellerIdentity.sellerId) return;

        setIsDeleting(true);
        setErrorBanner('');

        const result = deleteSellerProduct(productToDelete.id, sellerIdentity.sellerId);
        setIsDeleting(false);

        if (!result.success) {
            setErrorBanner(result.error || 'Could not delete the selected product.');
            setProductToDelete(null);
            return;
        }

        const deletedName = productToDelete.name;
        setProductToDelete(null);
        setStatusBanner(`"${deletedName}" was permanently removed from your inventory.`);
        if (toast?.showToast) {
            toast.showToast(`"${deletedName}" deleted.`);
        }
    };

    return (
        <SellerLayout
            eyebrow="INVENTORY"
            title="My Products"
            subtitle="View, search, edit, and manage only the furniture pieces listed under your account."
            headerActions={
                <Link to={SELLER_ROUTES.ADD_PRODUCT} className="seller-btn seller-btn--primary">
                    + Add Product
                </Link>
            }
        >
            {statusBanner && (
                <div className="seller-alert seller-alert--success" role="status">
                    <span>{statusBanner}</span>
                    <button
                        type="button"
                        className="seller-alert-dismiss"
                        onClick={() => setStatusBanner('')}
                        aria-label="Dismiss notification"
                    >
                        ✕
                    </button>
                </div>
            )}

            {errorBanner && (
                <div className="seller-alert seller-alert--error" role="alert">
                    <span>{errorBanner}</span>
                    <button
                        type="button"
                        className="seller-alert-dismiss"
                        onClick={() => setErrorBanner('')}
                        aria-label="Dismiss error"
                    >
                        ✕
                    </button>
                </div>
            )}

            {products.length === 0 ? (
                <section className="seller-empty-state">
                    <div className="seller-empty-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                            <path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" />
                        </svg>
                    </div>
                    <h2>You haven&apos;t added any products yet</h2>
                    <p>
                        Add your first furniture listing to start tracking stock and managing your
                        AISLE catalogue.
                    </p>
                    <Link to={SELLER_ROUTES.ADD_PRODUCT} className="seller-btn seller-btn--primary">
                        + Add Your First Product
                    </Link>
                </section>
            ) : (
                <>
                    {/* Search & Filters Bar */}
                    <section className="seller-toolbar" aria-label="Search and filter products">
                        <div className="seller-search-box">
                            <label htmlFor="seller-product-search" className="seller-sr-only">
                                Search products by name
                            </label>
                            <span className="seller-search-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-3.5-3.5" />
                                </svg>
                            </span>
                            <input
                                id="seller-product-search"
                                type="search"
                                placeholder="Search your products by name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="seller-filter-group">
                            <div className="seller-filter-field">
                                <label htmlFor="seller-filter-category">Category</label>
                                <select
                                    id="seller-filter-category"
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                >
                                    <option value="all">All Categories</option>
                                    {SELLER_CATEGORIES.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="seller-filter-field">
                                <label htmlFor="seller-filter-stock">Stock Status</label>
                                <select
                                    id="seller-filter-stock"
                                    value={stockFilter}
                                    onChange={(e) => setStockFilter(e.target.value)}
                                >
                                    <option value="all">All Stock</option>
                                    <option value="in-stock">In Stock</option>
                                    <option value="out-of-stock">Out of Stock</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <div className="seller-results-bar">
                        <p className="seller-results-count">
                            Showing <strong>{filteredProducts.length}</strong> of{' '}
                            <strong>{products.length}</strong>{' '}
                            {products.length === 1 ? 'product' : 'products'}
                        </p>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="seller-text-link"
                                onClick={handleResetFilters}
                            >
                                Reset filters
                            </button>
                        )}
                    </div>

                    {filteredProducts.length === 0 ? (
                        <section className="seller-empty-state seller-empty-state--compact">
                            <h3>No matching products found</h3>
                            <p>
                                No products match your current search or filter selection. Try
                                adjusting your filters to view your inventory.
                            </p>
                            <button
                                type="button"
                                className="seller-btn seller-btn--secondary"
                                onClick={handleResetFilters}
                            >
                                Clear Search &amp; Filters
                            </button>
                        </section>
                    ) : (
                        <section className="seller-products-grid" aria-label="Seller product list">
                            {filteredProducts.map((product) => (
                                <SellerProductCard
                                    key={product.id}
                                    product={product}
                                    onDeleteRequest={(item) => setProductToDelete(item)}
                                />
                            ))}
                        </section>
                    )}
                </>
            )}

            <DeleteConfirmModal
                isOpen={Boolean(productToDelete)}
                productName={productToDelete?.name}
                isDeleting={isDeleting}
                onCancel={() => setProductToDelete(null)}
                onConfirm={handleConfirmDelete}
            />
        </SellerLayout>
    );
}
