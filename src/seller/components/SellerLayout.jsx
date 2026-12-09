import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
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
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();
    const auth = useAuth();
    const toast = useToast();
    const sellerIdentity = useSellerIdentity();

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!showLogoutModal) return undefined;
        const handleEsc = (e) => {
            if (e.key === 'Escape') setShowLogoutModal(false);
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [showLogoutModal]);

    const handleConfirmLogout = () => {
        if (auth?.logout) {
            auth.logout();
        }
        setShowLogoutModal(false);
        if (toast?.showToast) {
            toast.showToast('You have been logged out.');
        }
        navigate('/login');
    };

    const redirectParam = encodeURIComponent(location.pathname || '/seller/dashboard');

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
                    <strong>{sellerIdentity.sellerEmail || sellerIdentity.sellerName}</strong> with
                    role <strong>{sellerIdentity.role || 'buyer'}</strong>. Switch to a seller
                    account to manage product listings.
                </p>
                <div className="seller-gate-actions">
                    <Link to="/" className="seller-btn seller-btn--secondary">
                        Return to Storefront
                    </Link>
                    <button
                        type="button"
                        className="seller-btn seller-btn--primary"
                        onClick={() => setShowLogoutModal(true)}
                    >
                        Switch Account
                    </button>
                </div>
            </section>
        );
    };

    const isAuthorized = sellerIdentity.isAuthenticated && sellerIdentity.isSeller;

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

                <Link to="/seller/dashboard" className="seller-mobile-brand">
                    <img
                        src="/assets/aisle-logo.png"
                        alt="AISLE"
                        className="seller-mobile-brand-logo"
                    />
                    <span className="seller-mobile-brand-text">AISLE</span>
                </Link>

                <Link to="/seller/add-product" className="seller-mobile-quick-add">
                    + Add
                </Link>
            </header>

            <div className="seller-workspace">
                <SellerSidebar
                    sellerIdentity={sellerIdentity}
                    mobileOpen={mobileMenuOpen}
                    onCloseMobile={() => setMobileMenuOpen(false)}
                    onRequestLogout={() => setShowLogoutModal(true)}
                />

                <main className="seller-main">
                    {(title || headerActions) && (
                        <header className="seller-page-header">
                            <div className="seller-page-header-text">
                                {eyebrow && <p className="seller-eyebrow">{eyebrow}</p>}
                                {title && <h1>{title}</h1>}
                                {subtitle && <p className="seller-page-subtitle">{subtitle}</p>}
                            </div>
                            {isAuthorized && headerActions && (
                                <div className="seller-page-header-actions">{headerActions}</div>
                            )}
                        </header>
                    )}

                    <div className="seller-page-body">
                        {isAuthorized ? children : renderAccessGate()}
                    </div>
                </main>
            </div>

            {showLogoutModal && (
                <div
                    className="seller-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="seller-logout-title"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setShowLogoutModal(false);
                    }}
                >
                    <div className="seller-modal-card">
                        <div className="seller-modal-icon" aria-hidden="true">
                            ↗
                        </div>
                        <h2 id="seller-logout-title">Leaving Seller Studio?</h2>
                        <p>Are you sure you want to log out of your AISLE account?</p>
                        <div className="seller-modal-actions">
                            <button
                                type="button"
                                className="seller-btn seller-btn--secondary"
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Stay
                            </button>
                            <button
                                type="button"
                                className="seller-btn seller-btn--primary"
                                onClick={handleConfirmLogout}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
