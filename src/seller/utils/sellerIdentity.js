import { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';

const ALLOWED_SELLER_ROLES = new Set(['seller', 'vendor', 'merchant', 'admin']);

/**
 * Reads existing AISLE auth keys in read-only mode when AuthContext values
 * are not passed explicitly. Never writes or invents auth storage keys.
 */
function readExistingAuthSnapshot() {
    if (typeof window === 'undefined' || !window.localStorage) {
        return {
            isSignedIn: false,
            currentUser: null,
            userName: '',
            userEmail: ''
        };
    }

    const isSignedIn = localStorage.getItem('aisleSignedIn') === 'true';
    let currentUser = null;
    try {
        const rawUser = localStorage.getItem('aisleUser');
        currentUser = rawUser ? JSON.parse(rawUser) : null;
    } catch (error) {
        currentUser = null;
    }

    const userName =
        (localStorage.getItem('aisleUserName') || '').trim() ||
        (currentUser?.firstName || currentUser?.name || '').trim();

    const userEmail =
        (localStorage.getItem('aisleUserEmail') || '').trim() ||
        (currentUser?.email || '').trim();

    return {
        isSignedIn,
        currentUser,
        userName,
        userEmail
    };
}

/**
 * Resolves a stable, non-hardcoded sellerId from the authenticated user object.
 * Prefers explicit ID fields that Nidhi's auth/role module may provide, and falls
 * back to the normalized account email if no explicit user ID field is present yet.
 */
export function resolveSellerId(user, fallbackEmail = '') {
    const candidateId =
        user?.sellerId ??
        user?.id ??
        user?.uid ??
        user?._id ??
        user?.userId;

    if (candidateId !== undefined && candidateId !== null && String(candidateId).trim() !== '') {
        return String(candidateId).trim();
    }

    const email = (user?.email || fallbackEmail || '').trim().toLowerCase();
    if (email) {
        return email;
    }

    return null;
}

/**
 * Evaluates whether the logged-in user holds a seller-capable role.
 * When Nidhi's role system has not attached a role property yet, signed-in
 * users are permitted so the seller studio can be tested without fake users,
 * while explicit non-seller roles (e.g. "buyer") are cleanly blocked.
 */
function evaluateSellerRole(user) {
    if (!user || typeof user !== 'object') {
        return { role: null, hasExplicitRole: false, isSellerRole: true };
    }

    if (typeof user.isSeller === 'boolean') {
        return {
            role: user.isSeller ? 'seller' : (user.role || 'buyer'),
            hasExplicitRole: true,
            isSellerRole: user.isSeller
        };
    }

    const rawRole = user.role || user.userRole || user.accountType || user.userType;
    if (typeof rawRole === 'string' && rawRole.trim() !== '') {
        const normalized = rawRole.trim().toLowerCase();
        return {
            role: normalized,
            hasExplicitRole: true,
            isSellerRole: ALLOWED_SELLER_ROLES.has(normalized)
        };
    }

    if (Array.isArray(user.roles) && user.roles.length > 0) {
        const normalizedRoles = user.roles.map((r) => String(r).trim().toLowerCase());
        const matched = normalizedRoles.some((r) => ALLOWED_SELLER_ROLES.has(r));
        return {
            role: normalizedRoles.join(', '),
            hasExplicitRole: true,
            isSellerRole: matched
        };
    }

    return { role: null, hasExplicitRole: false, isSellerRole: true };
}

/**
 * Adapter converting AISLE's AuthContext / localStorage user state into
 * seller identity metadata.
 */
export function getSellerIdentity(authState) {
    const snapshot = authState || readExistingAuthSnapshot();
    const isSignedIn = Boolean(snapshot?.isSignedIn);
    const currentUser = snapshot?.currentUser || null;
    const sellerEmail = (snapshot?.userEmail || currentUser?.email || '').trim();
    const sellerName = (
        snapshot?.userName ||
        currentUser?.name ||
        [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') ||
        ''
    ).trim();

    if (!isSignedIn) {
        return {
            isAuthenticated: false,
            isSeller: false,
            hasExplicitRole: false,
            role: null,
            sellerId: null,
            sellerName: '',
            sellerEmail: '',
            user: null
        };
    }

    const sellerId = resolveSellerId(currentUser, sellerEmail);
    const { role, hasExplicitRole, isSellerRole } = evaluateSellerRole(currentUser);
    const isAuthenticated = Boolean(sellerId);

    return {
        isAuthenticated,
        isSeller: isAuthenticated && isSellerRole,
        hasExplicitRole,
        role,
        sellerId,
        sellerName: sellerName || sellerEmail || 'Seller',
        sellerEmail,
        user: currentUser
    };
}

/**
 * React hook wrapping AuthContext with the seller identity adapter.
 */
export function useSellerIdentity() {
    const auth = useAuth();
    const isSignedIn = auth?.isSignedIn;
    const currentUser = auth?.currentUser;
    const userName = auth?.userName;
    const userEmail = auth?.userEmail;

    return useMemo(() => {
        return getSellerIdentity({
            isSignedIn,
            currentUser,
            userName,
            userEmail
        });
    }, [isSignedIn, currentUser, userName, userEmail]);
}
