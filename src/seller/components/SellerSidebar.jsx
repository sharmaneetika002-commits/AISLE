import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SELLER_ROUTES } from '../utils/sellerConstants';

export default function SellerSidebar({
    sellerIdentity,
    mobileOpen,
    onCloseMobile,
    onRequestLogout
}) {
    const location = useLocation();
    const pathname = location.pathname;

    const isDashboardActive = pathname === SELLER_ROUTES.DASHBOARD;
    const isAddActive = pathname === SELLER_ROUTES.ADD_PRODUCT;
    const isProductsActive =
        pathname === SELLER_ROUTES.MY_PRODUCTS ||
        pathname.startsWith(`${SELLER_ROUTES.EDIT_PRODUCT}/`);

    const handleNavClick = () => {
        if (onCloseMobile) onCloseMobile();
    };

    const initial = (sellerIdentity?.sellerName || 'S').trim().charAt(0).toUpperCase();

    return (
        <>
            {mobileOpen && (
                <div
                    className="seller-sidebar-backdrop"
                    onClick={onCloseMobile}
                    aria-hidden="true"
                />
            )}

            <aside
                className={`seller-sidebar ${mobileOpen ? 'seller-sidebar--open' : ''}`}
                aria-label="Seller Navigation"
            >
                <div className="seller-sidebar-top">
                    <div className="seller-brand-row">
                        <Link
                            to={SELLER_ROUTES.DASHBOARD}
                            className="seller-brand"
                            onClick={handleNavClick}
                        >
                            <img
                                src="/assets/aisle-logo.png"
                                alt="AISLE"
                                className="seller-brand-logo"
                            />
                            <div className="seller-brand-copy">
                                <span className="seller-brand-text">AISLE</span>
                                <span className="seller-brand-sub">Seller Studio</span>
                            </div>
                        </Link>

                        <button
                            type="button"
                            className="seller-sidebar-close"
                            onClick={onCloseMobile}
                            aria-label="Close navigation menu"
                        >
                            ✕
                        </button>
                    </div>

                    {sellerIdentity?.isAuthenticated && (
                        <div className="seller-identity-pill">
                            <div className="seller-identity-avatar" aria-hidden="true">
                                {initial}
                            </div>
                            <div className="seller-identity-meta">
                                <span className="seller-identity-name">
                                    {sellerIdentity.sellerName}
                                </span>
                                {sellerIdentity.sellerEmail && (
                                    <span className="seller-identity-email">
                                        {sellerIdentity.sellerEmail}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    <nav className="seller-nav" aria-label="Seller Studio pages">
                        <Link
                            to={SELLER_ROUTES.DASHBOARD}
                            className={`seller-nav-item ${isDashboardActive ? 'seller-nav-item--active' : ''}`}
                            aria-current={isDashboardActive ? 'page' : undefined}
                            onClick={handleNavClick}
                        >
                            <span className="seller-nav-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                    <rect x="3" y="3" width="7" height="8" rx="1.5" />
                                    <rect x="14" y="3" width="7" height="5" rx="1.5" />
                                    <rect x="14" y="12" width="7" height="9" rx="1.5" />
                                    <rect x="3" y="15" width="7" height="6" rx="1.5" />
                                </svg>
                            </span>
                            <span>Dashboard</span>
                        </Link>

                        <Link
                            to={SELLER_ROUTES.ADD_PRODUCT}
                            className={`seller-nav-item ${isAddActive ? 'seller-nav-item--active' : ''}`}
                            aria-current={isAddActive ? 'page' : undefined}
                            onClick={handleNavClick}
                        >
                            <span className="seller-nav-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M12 8v8M8 12h8" />
                                </svg>
                            </span>
                            <span>Add Product</span>
                        </Link>

                        <Link
                            to={SELLER_ROUTES.MY_PRODUCTS}
                            className={`seller-nav-item ${isProductsActive ? 'seller-nav-item--active' : ''}`}
                            aria-current={isProductsActive ? 'page' : undefined}
                            onClick={handleNavClick}
                        >
                            <span className="seller-nav-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                    <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                                    <path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" />
                                </svg>
                            </span>
                            <span>My Products</span>
                        </Link>
                    </nav>
                </div>

                <div className="seller-sidebar-bottom">
                    <div className="seller-sidebar-divider" />

                    <Link
                        to="/"
                        className="seller-nav-item seller-nav-item--subtle"
                        onClick={handleNavClick}
                    >
                        <span className="seller-nav-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </span>
                        <span>View Storefront</span>
                    </Link>

                    {sellerIdentity?.isAuthenticated && (
                        <button
                            type="button"
                            className="seller-nav-item seller-nav-item--logout"
                            onClick={() => {
                                handleNavClick();
                                if (onRequestLogout) onRequestLogout();
                            }}
                        >
                            <span className="seller-nav-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                    <path d="M16 17l5-5-5-5" />
                                    <path d="M21 12H9" />
                                </svg>
                            </span>
                            <span>Logout</span>
                        </button>
                    )}
                </div>
            </aside>
        </>
    );
}
