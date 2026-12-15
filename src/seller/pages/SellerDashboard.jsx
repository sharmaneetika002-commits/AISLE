import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import SellerLayout from '../components/SellerLayout';
import {
    SELLER_ROUTES,
    formatSellerDate,
    formatSellerPrice
} from '../utils/sellerConstants';
import { useSellerIdentity } from '../utils/sellerIdentity';
import { useSellerProducts } from '../utils/useSellerProducts';
import '../styles/seller-dashboard.css';

export default function SellerDashboard() {
    const sellerIdentity = useSellerIdentity();
    const { products } = useSellerProducts(sellerIdentity.sellerId);

    const stats = useMemo(() => {
        const totalProducts = products.length;
        let totalStock = 0;
        let outOfStockCount = 0;

        for (const product of products) {
            const stock = Number(product.stock) || 0;
            totalStock += stock;
            if (stock === 0) {
                outOfStockCount += 1;
            }
        }

        return {
            totalProducts,
            totalStock,
            outOfStockCount
        };
    }, [products]);

    const recentProducts = useMemo(() => {
        return [...products]
            .sort((a, b) => {
                const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
                const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
                return dateB - dateA;
            })
            .slice(0, 5);
    }, [products]);

    return (
        <SellerLayout
            eyebrow="SELLER OVERVIEW"
            title="Seller Dashboard"
            subtitle="Monitor your AISLE furniture catalogue, stock availability, and recent listings."
            headerActions={
                <Link to={SELLER_ROUTES.ADD_PRODUCT} className="seller-btn seller-btn--primary">
                    + Add New Product
                </Link>
            }
        >
            {/* Welcome Banner */}
            <section className="seller-welcome-banner">
                <div className="seller-welcome-copy">
                    <p className="seller-welcome-kicker">WELCOME BACK</p>
                    <h2>{sellerIdentity.sellerName}</h2>
                    {sellerIdentity.sellerEmail && (
                        <p className="seller-welcome-email">{sellerIdentity.sellerEmail}</p>
                    )}
                    <p className="seller-welcome-desc">
                        Manage your handcrafted pieces, keep stock counts accurate, and prepare
                        listings for the AISLE storefront.
                    </p>
                </div>

                <div className="seller-welcome-actions">
                    <Link
                        to={SELLER_ROUTES.ADD_PRODUCT}
                        className="seller-btn seller-btn--primary"
                    >
                        + Add New Product
                    </Link>
                    <Link
                        to={SELLER_ROUTES.MY_PRODUCTS}
                        className="seller-btn seller-btn--secondary"
                    >
                        Manage My Products
                    </Link>
                </div>
            </section>

            {/* Dynamic Metrics */}
            <section className="seller-stats-grid" aria-label="Inventory statistics">
                <article className="seller-stat-card">
                    <div className="seller-stat-top">
                        <span className="seller-stat-label">Total Products</span>
                        <span className="seller-stat-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                                <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                                <path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" />
                            </svg>
                        </span>
                    </div>
                    <strong className="seller-stat-value">{stats.totalProducts}</strong>
                    <span className="seller-stat-note">
                        {stats.totalProducts === 1
                            ? 'Listed piece in your catalogue'
                            : 'Listed pieces in your catalogue'}
                    </span>
                </article>

                <article className="seller-stat-card">
                    <div className="seller-stat-top">
                        <span className="seller-stat-label">Total Available Stock</span>
                        <span className="seller-stat-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                                <path d="M9 12l2 2 4-4" />
                                <circle cx="12" cy="12" r="9" />
                            </svg>
                        </span>
                    </div>
                    <strong className="seller-stat-value">{stats.totalStock}</strong>
                    <span className="seller-stat-note">Units ready across all active listings</span>
                </article>

                <article
                    className={`seller-stat-card ${stats.outOfStockCount > 0 ? 'seller-stat-card--warn' : ''}`}
                >
                    <div className="seller-stat-top">
                        <span className="seller-stat-label">Out-of-Stock Products</span>
                        <span className="seller-stat-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 8v5M12 16h.01" />
                            </svg>
                        </span>
                    </div>
                    <strong className="seller-stat-value">{stats.outOfStockCount}</strong>
                    <span className="seller-stat-note">
                        {stats.outOfStockCount === 0
                            ? 'All listed items have stock'
                            : 'Items needing restock attention'}
                    </span>
                </article>
            </section>

            {/* Quick Navigation Cards */}
            <section className="seller-quick-nav" aria-label="Quick navigation">
                <Link to={SELLER_ROUTES.ADD_PRODUCT} className="seller-quick-card">
                    <div className="seller-quick-card-icon" aria-hidden="true">
                        +
                    </div>
                    <div className="seller-quick-card-text">
                        <h3>Add Product</h3>
                        <p>Upload photos, pricing, room placement, and stock count.</p>
                    </div>
                    <span className="seller-quick-arrow" aria-hidden="true">
                        →
                    </span>
                </Link>

                <Link to={SELLER_ROUTES.MY_PRODUCTS} className="seller-quick-card">
                    <div className="seller-quick-card-icon" aria-hidden="true">
                        ≡
                    </div>
                    <div className="seller-quick-card-text">
                        <h3>My Products</h3>
                        <p>Search, filter, update details, or remove your listings.</p>
                    </div>
                    <span className="seller-quick-arrow" aria-hidden="true">
                        →
                    </span>
                </Link>
            </section>

            {/* Recent Products */}
            <section className="seller-recent-section">
                <div className="seller-section-heading">
                    <div>
                        <h2>Recent Products</h2>
                        <p>Your latest furniture additions and updates</p>
                    </div>
                    {products.length > 0 && (
                        <Link to={SELLER_ROUTES.MY_PRODUCTS} className="seller-text-link">
                            View all ({products.length})
                        </Link>
                    )}
                </div>

                {recentProducts.length === 0 ? (
                    <div className="seller-empty-state">
                        <div className="seller-empty-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                                <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                                <path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" />
                            </svg>
                        </div>
                        <h3>No products listed yet</h3>
                        <p>
                            Start building your AISLE storefront presence by adding your first
                            furniture piece.
                        </p>
                        <Link
                            to={SELLER_ROUTES.ADD_PRODUCT}
                            className="seller-btn seller-btn--primary"
                        >
                            Add Your First Product
                        </Link>
                    </div>
                ) : (
                    <div className="seller-recent-list">
                        {recentProducts.map((product) => {
                            const isOut = Number(product.stock) === 0;
                            return (
                                <article key={product.id} className="seller-recent-row">
                                    <div className="seller-recent-thumb">
                                        {product.image ? (
                                            <img src={product.image} alt={product.name} />
                                        ) : (
                                            <span>AISLE</span>
                                        )}
                                    </div>

                                    <div className="seller-recent-info">
                                        <h3>{product.name}</h3>
                                        <p>
                                            {product.category} • {product.room} • Added{' '}
                                            {formatSellerDate(product.createdAt)}
                                        </p>
                                    </div>

                                    <div className="seller-recent-price">
                                        {formatSellerPrice(product.price)}
                                    </div>

                                    <div
                                        className={`seller-recent-stock ${isOut ? 'seller-recent-stock--out' : 'seller-recent-stock--in'}`}
                                    >
                                        {isOut ? 'Out of Stock' : `${product.stock} in stock`}
                                    </div>

                                    <Link
                                        to={`${SELLER_ROUTES.EDIT_PRODUCT}/${encodeURIComponent(product.id)}`}
                                        className="seller-btn seller-btn--secondary seller-btn--sm"
                                    >
                                        Edit
                                    </Link>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </SellerLayout>
    );
}
