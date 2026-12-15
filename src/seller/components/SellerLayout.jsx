
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSellerIdentity } from '../utils/sellerIdentity';
import SellerSidebar from './SellerSidebar';
import '../styles/seller-layout.css';

export default function SellerLayout({
    eyebrow = 'SELLER STUDIO',
    title,
    subtitle,
    headerActions = null,
    children
}) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const location = useLocation();
    const sellerIdentity = useSellerIdentity();

    // Close the mobile menu whenever the user changes pages.
    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    const redirectParam = encodeURIComponent(
        location.pathname || '/seller/dashboard'
    );

    // Display the appropriate access message.
    const renderAccessGate = () => {
        if (!sellerIdentity.isAuthenticated) {
            return (
                <section className="seller-gate-card">
                    <div className="seller-gate-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <rect x="3" y="11" width="18" height="10" rx="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                    </div>

                    <p className="seller-eyebrow">SELLER AUTHENTICATION</p>
                    <h2>Sign in to access your Seller Studio</h2>

                    <p className="seller-gate-copy">
                        Your AISLE seller dashboard, catalogue listings, and inventory controls are
                        tied to your signed-in account. Please log in or create an account to manage
                        your products.
                    </p>

                    <div className="seller-gate-actions">
                        <Link
                            to={`/login?redirect=${redirectParam}`}
                            className="seller-btn seller-btn--primary"
                        >
                            Log In to Continue
                        </Link>

                        <Link
                            to={`/signup?redirect=${redirectParam}`}
                            className="seller-btn seller-btn--secondary"
                        >
                            Create Seller Account
                        </Link>
                    </div>
                </section>
            );
        }

        return (
            <section className="seller-gate-card">
                <div className="seller-gate-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8v5M12 16h.01" />
                    </svg>
                </div>

                <p className="seller-eyebrow">ACCESS RESTRICTED</p>
                <h2>Seller account required</h2>

                <p className="seller-gate-copy">
                    You are currently signed in as{' '}
                    <strong>
                        {sellerIdentity.sellerEmail || sellerIdentity.sellerName}
                    </strong>{' '}
                    with role <strong>{sellerIdentity.role || 'buyer'}</strong>.
                    Switch to a seller account to manage product listings.
                </p>

                <div className="seller-gate-actions">
                    <Link
                        to="/"
                        className="seller-btn seller-btn--secondary"
                    >
                        Return to Storefront
                    </Link>
                </div>
            </section>
        );
    };

    const isAuthorized =
        sellerIdentity.isAuthenticated && sellerIdentity.isSeller;

    return (
        <div className="seller-shell">

            {/* Mobile Sticky Top Header */}
            <header className="seller-mobile-topbar">
                <button
                    type="button"
                    className="seller-mobile-menu-btn"
                    onClick={() => setMobileMenuOpen(true)}
                    aria-label="Open seller navigation menu"
                    aria-expanded={mobileMenuOpen ? 'true' : 'false'}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <Link
                    to="/seller/dashboard"
                    className="seller-mobile-brand"
                >
                    <img
                        src="/assets/aisle-logo.png"
                        alt="AISLE"
                        className="seller-mobile-brand-logo"
                    />
                    <span className="seller-mobile-brand-text">AISLE</span>
                </Link>

                <Link
                    to="/seller/add-product"
                    className="seller-mobile-quick-add"
                >
                    + Add
                </Link>
            </header>

            <div className="seller-workspace">

                {/* Seller Navigation */}
                <SellerSidebar
                    sellerIdentity={sellerIdentity}
                    mobileOpen={mobileMenuOpen}
                    onCloseMobile={() => setMobileMenuOpen(false)}
                />

                {/* Main Content */}
                <main className="seller-main">

                    {(title || headerActions) && (
                        <header className="seller-page-header">
                            <div className="seller-page-header-text">
                                {eyebrow && (
                                    <p className="seller-eyebrow">{eyebrow}</p>
                                )}

                                {title && <h1>{title}</h1>}

                                {subtitle && (
                                    <p className="seller-page-subtitle">{subtitle}</p>
                                )}
                            </div>

                            {isAuthorized && headerActions && (
                                <div className="seller-page-header-actions">
                                    {headerActions}
                                </div>
                            )}
                        </header>
                    )}

                    <div className="seller-page-body">
                        {isAuthorized ? children : renderAccessGate()}
                    </div>

                </main>
            </div>
        </div>
    );
}
