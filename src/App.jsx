
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RoleProtectedRoute from './components/RoleProtectedRoute';
import SellerRoutePlaceholder from './components/SellerRoutePlaceholder';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import DealsPage from './pages/DealsPage';
import AboutPage from './pages/AboutPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import WishlistPage from './pages/WishlistPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AccountPage from './pages/AccountPage';

import SellerDashboard from './seller/pages/SellerDashboard';
import AddProduct from './seller/pages/AddProduct';
import MyProducts from './seller/pages/MyProducts';
import EditProduct from './seller/pages/EditProduct';
import SellerRegistration from './seller/pages/SellerRegistration';

function ScrollToTop() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (hash) {
            const id = hash.replace('#', '');
            const elem = document.getElementById(id);

            if (elem) {
                elem.scrollIntoView({ behavior: 'smooth' });
                return;
            }
        }

        window.scrollTo(0, 0);
    }, [pathname, hash]);

    return null;
}

function MainLayout({ children }) {
    return (
        <div className="site-wrapper">
            <Navbar />
            {children}
            <Footer />
        </div>
    );
}

export default function App() {
    return (
        <ToastProvider>
            <CartProvider>
                <WishlistProvider>
                    <AuthProvider>
                        <BrowserRouter>
                            <ScrollToTop />

                            <Routes>
                                {/* Authentication pages */}
                                <Route path="/login" element={<LoginPage />} />
                                <Route path="/signup" element={<SignupPage />} />

                                {/* Standard website pages */}
                                <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
                                <Route path="/home" element={<MainLayout><HomePage /></MainLayout>} />
                                <Route path="/products" element={<MainLayout><ProductsPage /></MainLayout>} />
                                <Route path="/categories" element={<MainLayout><HomePage /></MainLayout>} />
                                <Route path="/deals" element={<MainLayout><DealsPage /></MainLayout>} />
                                <Route path="/about" element={<MainLayout><AboutPage /></MainLayout>} />
                                <Route
                                    path="/cart"
                                    element={
                                        <RoleProtectedRoute allowedRoles={['buyer']} allowGuests>
                                            <MainLayout><CartPage /></MainLayout>
                                        </RoleProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/checkout"
                                    element={
                                        <RoleProtectedRoute allowedRoles={['buyer']} allowGuests>
                                            <MainLayout><CheckoutPage /></MainLayout>
                                        </RoleProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/wishlist"
                                    element={
                                        <RoleProtectedRoute allowedRoles={['buyer']} allowGuests>
                                            <MainLayout><WishlistPage /></MainLayout>
                                        </RoleProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/account"
                                    element={
                                        <RoleProtectedRoute allowedRoles={['buyer']}>
                                            <MainLayout><AccountPage /></MainLayout>
                                        </RoleProtectedRoute>
                                    }
                                />

                                {/* Seller-only protected routes (destination component pending Monika's Seller Dashboard) */}
                                <Route
                                    path="/seller"
                                    element={
                                        <RoleProtectedRoute allowedRoles={['seller']}>
                                            <Navigate to="/seller/dashboard" replace />
                                        </RoleProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/seller/dashboard"
                                    element={
                                        <RoleProtectedRoute allowedRoles={['seller']}>
                                            <SellerRoutePlaceholder />
                                        </RoleProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/seller/*"
                                    element={
                                        <RoleProtectedRoute allowedRoles={['seller']}>
                                            <SellerRoutePlaceholder />
                                        </RoleProtectedRoute>
                                    }
                                />

                                {/* Seller registration */}
                                <Route
                                    path="/seller/register"
                                    element={<SellerRegistration />}
                                />

                                {/* Seller Studio */}
                                <Route path="/seller" element={<SellerDashboard />} />
                                <Route path="/seller/dashboard" element={<SellerDashboard />} />
                                <Route path="/seller/add-product" element={<AddProduct />} />
                                <Route path="/seller/products" element={<MyProducts />} />
                                <Route path="/seller/edit-product/:productId" element={<EditProduct />} />

                                {/* Fallback route */}
                                <Route
                                    path="*"
                                    element={<MainLayout><HomePage /></MainLayout>}
                                />
                            </Routes>

                        </BrowserRouter>
                    </AuthProvider>
                </WishlistProvider>
            </CartProvider>
        </ToastProvider>
    );
}
