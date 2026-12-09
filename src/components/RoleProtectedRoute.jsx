import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Reusable role-based route protection component.
 * - Unauthenticated users are redirected to login (unless allowGuests is true).
 * - Authenticated users whose role is not in allowedRoles are redirected to their role's home.
 */
export default function RoleProtectedRoute({
    children,
    allowedRoles = [],
    allowGuests = false,
    unauthenticatedRedirect = '/login',
    unauthorizedRedirect
}) {
    const { isSignedIn, userRole } = useAuth();
    const location = useLocation();

    if (!isSignedIn) {
        if (allowGuests) {
            return children || <Outlet />;
        }

        const target = `${location.pathname}${location.search}${location.hash}`;
        return (
            <Navigate
                to={`${unauthenticatedRedirect}?redirect=${encodeURIComponent(target)}`}
                state={{ redirectTo: target }}
                replace
            />
        );
    }

    if (!allowedRoles.includes(userRole)) {
        const fallbackPath =
            unauthorizedRedirect || (userRole === 'seller' ? '/seller/dashboard' : '/');

        return (
            <Navigate
                to={fallbackPath}
                state={{ unauthorizedFrom: location.pathname }}
                replace
            />
        );
    }

    return children || <Outlet />;
}
