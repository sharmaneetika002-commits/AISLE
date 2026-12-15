import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Temporary route integration placeholder for the Seller Dashboard destination.
 * Monika will supply the full Seller Dashboard, Seller Sidebar, Add Product,
 * and My Products components and replace this placeholder on /seller/dashboard.
 */
export default function SellerRoutePlaceholder() {
    const navigate = useNavigate();
    const { userName, userEmail, userRole, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                background: '#f7f3ed',
                color: '#302721',
                display: 'flex',
                flexDirection: 'column'
            }}
        >
            <header
                style={{
                    height: '78px',
                    padding: '0 7%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #ded5ca',
                    background: '#f7f3ed'
                }}
            >
                <span
                    style={{
                        fontFamily: 'Georgia, "Times New Roman", serif',
                        fontSize: '28px',
                        fontWeight: 600,
                        letterSpacing: '3px'
                    }}
                >
                    AISLE
                </span>
                <button
                    type="button"
                    id="sellerLogoutButton"
                    onClick={handleLogout}
                    style={{
                        padding: '10px 20px',
                        border: '1px solid #302721',
                        background: '#302721',
                        color: '#f5f1eb',
                        fontSize: '13px',
                        fontWeight: 600,
                        letterSpacing: '0.8px',
                        cursor: 'pointer'
                    }}
                >
                    LOG OUT
                </button>
            </header>

            <main
                style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '40px 20px'
                }}
            >
                <section
                    style={{
                        maxWidth: '540px',
                        width: '100%',
                        background: '#ffffff',
                        border: '1px solid #ded5ca',
                        padding: '40px',
                        textAlign: 'center',
                        boxShadow: '0 15px 45px rgba(48, 39, 33, 0.06)'
                    }}
                >
                    <p
                        style={{
                            fontSize: '11px',
                            letterSpacing: '3px',
                            textTransform: 'uppercase',
                            color: '#9a7048',
                            fontWeight: 600,
                            marginBottom: '12px'
                        }}
                    >
                        SELLER ROUTE PROTECTED
                    </p>
                    <h1
                        style={{
                            fontFamily: 'Georgia, "Times New Roman", serif',
                            fontSize: '32px',
                            fontWeight: 500,
                            marginBottom: '14px'
                        }}
                    >
                        Seller Dashboard
                    </h1>
                    <p
                        style={{
                            fontSize: '14px',
                            color: '#55504a',
                            lineHeight: 1.6,
                            marginBottom: '22px'
                        }}
                    >
                        Signed in as <strong>{userName || userEmail}</strong> ({userEmail}) with role{' '}
                        <code>{userRole}</code>.
                    </p>
                    <p
                        style={{
                            fontSize: '13px',
                            color: '#76695e',
                            lineHeight: 1.6,
                            padding: '14px 16px',
                            background: '#f5f2eb',
                            border: '1px solid #ded5ca'
                        }}
                    >
                        This destination is awaiting Monika&apos;s Seller Dashboard component
                        integration.
                    </p>
                </section>
            </main>
        </div>
    );
}
