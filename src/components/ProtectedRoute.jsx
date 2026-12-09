import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Reusable guard for routes that require an authenticated session.
 */
export default function ProtectedRoute({ children, redirectTo = '/login' }) {
    const { isSignedIn } = useAuth();
    const location = useLocation();

    if (!isSignedIn) {
        const target = `${location.pathname}${location.search}${location.hash}`;
        return (
            <Navigate
                to={`${redirectTo}?redirect=${encodeURIComponent(target)}`}
                state={{ redirectTo: target }}
                replace
            />
        );
    }

    return children || <Outlet />;
}
