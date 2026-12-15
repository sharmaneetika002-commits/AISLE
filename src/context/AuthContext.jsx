
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export const VALID_ROLES = ['buyer', 'seller'];
export const DEFAULT_ROLE = 'buyer';

const USERS_STORAGE_KEY = 'aisleUsers';
const SESSION_USER_KEY = 'aisleUser';
const SESSION_SIGNED_IN_KEY = 'aisleSignedIn';
const SESSION_NAME_KEY = 'aisleUserName';
const SESSION_EMAIL_KEY = 'aisleUserEmail';
const SESSION_ROLE_KEY = 'aisleUserRole';

export function isValidRole(role) {
    return role === 'buyer' || role === 'seller';
}

export function normalizeStoredRole(role) {
    return role === 'seller' ? 'seller' : DEFAULT_ROLE;
}

function generateUserId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    return `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readJsonSafe(key) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

function normalizeEmail(email) {
    return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function readUsersRegistry() {
    const storedUsers = readJsonSafe(USERS_STORAGE_KEY);

    const registry = Array.isArray(storedUsers)
        ? storedUsers
            .filter((u) => u && typeof u === 'object' && normalizeEmail(u.email))
            .map((u) => ({
                ...u,
                role: normalizeStoredRole(u.role)
            }))
        : [];

    // Preserve any legacy single-user record in aisleUser if not yet in aisleUsers
    const legacyUser = readJsonSafe(SESSION_USER_KEY);

    if (legacyUser && typeof legacyUser === 'object' && normalizeEmail(legacyUser.email)) {
        const legacyEmail = normalizeEmail(legacyUser.email);
        const alreadyPresent = registry.some(
            (u) => normalizeEmail(u.email) === legacyEmail
        );

        if (!alreadyPresent) {
            registry.push({
                ...legacyUser,
                id: legacyUser.id || generateUserId(),
                role: normalizeStoredRole(legacyUser.role)
            });
        }
    }

    return registry;
}

function writeUsersRegistry(users) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function syncUserInRegistry(userObj) {
    if (!userObj || !normalizeEmail(userObj.email)) return;

    const registry = readUsersRegistry();
    const targetEmail = normalizeEmail(userObj.email);

    const normalizedRecord = {
        ...userObj,
        id: userObj.id || generateUserId(),
        role: normalizeStoredRole(userObj.role)
    };

    const existingIndex = registry.findIndex(
        (u) =>
            (normalizedRecord.id && u.id === normalizedRecord.id) ||
            normalizeEmail(u.email) === targetEmail
    );

    if (existingIndex >= 0) {
        registry[existingIndex] = {
            ...registry[existingIndex],
            ...normalizedRecord
        };
    } else {
        registry.push(normalizedRecord);
    }

    writeUsersRegistry(registry);
}

function readAuthState() {
    const signed = localStorage.getItem(SESSION_SIGNED_IN_KEY) === 'true';

    if (!signed) {
        return {
            isSignedIn: false,
            currentUser: null,
            userName: '',
            userEmail: '',
            userRole: null
        };
    }

    const parsed = readJsonSafe(SESSION_USER_KEY);

    if (!parsed || typeof parsed !== 'object') {
        return {
            isSignedIn: false,
            currentUser: null,
            userName: '',
            userEmail: '',
            userRole: null
        };
    }

    const role = normalizeStoredRole(parsed.role);

    const normalizedUser = {
        ...parsed,
        role
    };

    const storedName = localStorage.getItem(SESSION_NAME_KEY);
    const storedEmail = localStorage.getItem(SESSION_EMAIL_KEY);

    const name =
        (storedName && storedName.trim()) ||
        (normalizedUser.firstName || normalizedUser.name || '').trim();

    const email =
        (storedEmail && storedEmail.trim()) ||
        (normalizedUser.email || '').trim();

    return {
        isSignedIn: true,
        currentUser: normalizedUser,
        userName: name,
        userEmail: email,
        userRole: role
    };
}

export function AuthProvider({ children }) {
    const [authState, setAuthState] = useState(readAuthState);

    const refreshAuth = useCallback(() => {
        const signed = localStorage.getItem(SESSION_SIGNED_IN_KEY) === 'true';

        if (signed) {
            const sessionUser = readJsonSafe(SESSION_USER_KEY);

            if (
                sessionUser &&
                typeof sessionUser === 'object' &&
                normalizeEmail(sessionUser.email)
            ) {
                const role = normalizeStoredRole(sessionUser.role);

                if (localStorage.getItem(SESSION_ROLE_KEY) !== role) {
                    localStorage.setItem(SESSION_ROLE_KEY, role);
                }

                syncUserInRegistry({ ...sessionUser, role });
            }
        }

        setAuthState(readAuthState());
    }, []);

    const updateCurrentUser = (updates) => {
        if (!currentUser || !updates || typeof updates !== 'object') {
            return false;
        }

        // Preserve existing account details and update only the supplied fields.
        const updatedUser = {
            ...currentUser,
            ...updates
        };

        // Save the updated account.
        localStorage.setItem(SESSION_USER_KEY, JSON.stringify(updatedUser));

        // Notify other components that the account has changed.
        window.dispatchEvent(new Event('aisleLoginUpdated'));

        // Refresh AuthContext state.
        refreshAuth();

        return true;
    };

    const signup = (user) => {
        if (!user || typeof user !== 'object') {
            return {
                success: false,
                message: 'Invalid registration details.'
            };
        }

        if (!isValidRole(user.role)) {
            return {
                success: false,
                message: 'Please select a valid account type (Buyer or Seller).'
            };
        }

        const email = (user.email || '').trim();
        const password = user.password || '';

        if (!email || !password) {
            return {
                success: false,
                message: 'Email and password are required to create an account.'
            };
        }

        const registry = readUsersRegistry();
        const emailKey = normalizeEmail(email);

        const existingUser = registry.find(
            (u) => normalizeEmail(u.email) === emailKey
        );

        if (existingUser) {
            return {
                success: false,
                message: 'An account with this email already exists. Please log in instead.'
            };
        }

        const firstName = (user.firstName || '').trim();
        const lastName = (user.lastName || '').trim();
        const fullName = (user.name || `${firstName} ${lastName}`).trim();

        const newUser = {
            ...user,
            id: user.id || generateUserId(),
            firstName,
            lastName,
            name: fullName,
            email,
            password,
            role: user.role
        };

        writeUsersRegistry([...registry, newUser]);

        localStorage.setItem(SESSION_USER_KEY, JSON.stringify(newUser));
        localStorage.setItem(SESSION_SIGNED_IN_KEY, 'true');
        localStorage.setItem(SESSION_NAME_KEY, newUser.firstName || newUser.name || '');
        localStorage.setItem(SESSION_EMAIL_KEY, newUser.email);
        localStorage.setItem(SESSION_ROLE_KEY, newUser.role);

        window.dispatchEvent(new Event('aisleLoginUpdated'));
        refreshAuth();

        return {
            success: true,
            user: newUser,
            role: newUser.role,
            message: `Welcome to Aisle, ${newUser.firstName || newUser.name}! Your ${newUser.role} account has been created successfully.`
        };
    };

    const login = (email, password, selectedRole = DEFAULT_ROLE) => {
        if (!isValidRole(selectedRole)) {
            return {
                success: false,
                message: 'Please select a valid account type (Buyer or Seller).'
            };
        }

        const registry = readUsersRegistry();

        if (registry.length === 0) {
            return {
                success: false,
                message: 'No account found. Please create an account first.'
            };
        }

        const emailKey = normalizeEmail(email);

        const matchedUser = registry.find(
            (u) => normalizeEmail(u.email) === emailKey
        );

        if (!matchedUser || password !== (matchedUser.password || '')) {
            return {
                success: false,
                message: 'Incorrect email or password. Please try again.'
            };
        }

        // Backward compatibility: existing accounts without a stored role default to buyer.
        const actualRole = normalizeStoredRole(matchedUser.role);

        if (actualRole !== selectedRole) {
            const actualLabel = actualRole === 'seller' ? 'Seller' : 'Buyer';

            return {
                success: false,
                message: `This account is registered as a ${actualLabel}. Please select ${actualLabel} to log in.`
            };
        }

        const sessionUser = {
            ...matchedUser,
            id: matchedUser.id || generateUserId(),
            role: actualRole
        };

        syncUserInRegistry(sessionUser);

        localStorage.setItem(SESSION_USER_KEY, JSON.stringify(sessionUser));
        localStorage.setItem(SESSION_SIGNED_IN_KEY, 'true');
        localStorage.setItem(SESSION_NAME_KEY, sessionUser.firstName || sessionUser.name || '');
        localStorage.setItem(SESSION_EMAIL_KEY, sessionUser.email || '');
        localStorage.setItem(SESSION_ROLE_KEY, actualRole);

        window.dispatchEvent(new Event('aisleLoginUpdated'));
        refreshAuth();

        return {
            success: true,
            user: sessionUser,
            role: actualRole,
            message: `Welcome back, ${sessionUser.firstName || sessionUser.name}!`
        };
    };

    const logout = () => {
        // Ensure any active user record is safely retained in aisleUsers before clearing session keys
        const activeUser = readJsonSafe(SESSION_USER_KEY);

        if (
            activeUser &&
            typeof activeUser === 'object' &&
            normalizeEmail(activeUser.email)
        ) {
            syncUserInRegistry(activeUser);
        }

        localStorage.removeItem(SESSION_SIGNED_IN_KEY);
        localStorage.removeItem(SESSION_USER_KEY);
        localStorage.removeItem(SESSION_NAME_KEY);
        localStorage.removeItem(SESSION_EMAIL_KEY);
        localStorage.removeItem(SESSION_ROLE_KEY);
        localStorage.removeItem('currentUser');
        localStorage.removeItem('loggedIn');

        window.dispatchEvent(new Event('aisleLoginUpdated'));
        refreshAuth();
    };

    useEffect(() => {
        // Migrate any pre-existing legacy aisleUser into aisleUsers on initial mount
        const legacyUser = readJsonSafe(SESSION_USER_KEY);

        if (
            legacyUser &&
            typeof legacyUser === 'object' &&
            normalizeEmail(legacyUser.email)
        ) {
            syncUserInRegistry(legacyUser);
        }

        const handleSync = () => refreshAuth();

        window.addEventListener('storage', handleSync);
        window.addEventListener('aisleLoginUpdated', handleSync);

        return () => {
            window.removeEventListener('storage', handleSync);
            window.removeEventListener('aisleLoginUpdated', handleSync);
        };
    }, [refreshAuth]);

    const { isSignedIn, currentUser, userName, userEmail, userRole } = authState;

    return (
        <AuthContext.Provider
            value={{
                isSignedIn,
                currentUser,
                userName,
                userEmail,
                userRole,
                isBuyer: isSignedIn && userRole === 'buyer',
                isSeller: isSignedIn && userRole === 'seller',
                login,
                signup,
                logout,
                refreshAuth,
                updateCurrentUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
