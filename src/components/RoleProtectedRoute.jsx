
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RoleProtectedRoute({
    children,
    allowedRoles = [],
    allowGuests = false,
    unauthenticatedRedirect = '/login',
    unauthorizedRedirect
}) {
    const { isSignedIn, roles, userRole } = useAuth();
    const location = useLocation();

    if (!isSignedIn) {
        if (allowGuests) {
            return children || <Outlet />;
        }

        const target =
            `${location.pathname}${location.search}${location.hash}`;

        return (
            <Navigate
                to={`${unauthenticatedRedirect}?redirect=${encodeURIComponent(target)}`}
                state={{ redirectTo: target }}
                replace
            />
        );
    }

    const hasAccess =
        allowedRoles.length === 0 ||
        allowedRoles.some(role => roles.includes(role));

    if (!hasAccess) {
        const fallbackPath =
            unauthorizedRedirect ||
            (roles.includes('seller') ? '/seller/dashboard' : '/');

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
