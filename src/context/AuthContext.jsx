
import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from 'react';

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
    return VALID_ROLES.includes(role);
}

// Convert old single-role accounts into the new multi-role format.
export function normalizeStoredRoles(user) {
    if (Array.isArray(user?.roles)) {
        const roles = [...new Set(user.roles.filter(isValidRole))];

        if (!roles.includes('buyer')) roles.unshift('buyer');

        return roles;
    }

    // Existing seller accounts gain buyer access too.
    return user?.role === 'seller'
        ? ['buyer', 'seller']
        : ['buyer'];
}

// Backward compatibility for older components.
export function normalizeStoredRole(role) {
    return role === 'seller' ? 'seller' : 'buyer';
}

function getPrimaryRole(roles) {
    return roles.includes('seller') ? 'seller' : 'buyer';
}

function generateUserId() {
    if (typeof crypto !== 'undefined' &&
        typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    return `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeEmail(email) {
    return typeof email === 'string'
        ? email.trim().toLowerCase()
        : '';
}

function readJsonSafe(key) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : null;
    } catch {
        return null;
    }
}

function normalizeUser(user) {
    const roles = normalizeStoredRoles(user);

    return {
        ...user,
        id: user.id || generateUserId(),
        roles,
        role: getPrimaryRole(roles),
        isSeller: roles.includes('seller')
    };
}

function readUsersRegistry() {
    const stored = readJsonSafe(USERS_STORAGE_KEY);
    const registry = Array.isArray(stored)
        ? stored
            .filter(user => user && normalizeEmail(user.email))
            .map(normalizeUser)
        : [];

    const legacy = readJsonSafe(SESSION_USER_KEY);

    if (legacy && normalizeEmail(legacy.email)) {
        const index = registry.findIndex(
            user => normalizeEmail(user.email) ===
                normalizeEmail(legacy.email)
        );

        if (index === -1) {
            registry.push(normalizeUser(legacy));
        } else {
            // Preserve the richer existing account information.
            registry[index] = normalizeUser({
                ...registry[index],
                ...legacy,
                roles: [
                    ...new Set([
                        ...normalizeStoredRoles(registry[index]),
                        ...normalizeStoredRoles(legacy)
                    ])
                ]
            });
        }
    }

    return registry;
}

function writeUsersRegistry(users) {
    localStorage.setItem(
        USERS_STORAGE_KEY,
        JSON.stringify(users)
    );
}

function syncUserInRegistry(user) {
    if (!user || !normalizeEmail(user.email)) return;

    const registry = readUsersRegistry();
    const normalized = normalizeUser(user);

    const index = registry.findIndex(
        item => item.id === normalized.id ||
            normalizeEmail(item.email) === normalizeEmail(normalized.email)
    );

    if (index >= 0) {
        registry[index] = {
            ...registry[index],
            ...normalized,
            roles: [
                ...new Set([
                    ...normalizeStoredRoles(registry[index]),
                    ...normalized.roles
                ])
            ]
        };
    } else {
        registry.push(normalized);
    }

    writeUsersRegistry(registry);
}

function writeSession(user) {
    const normalized = normalizeUser(user);

    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(normalized));
    localStorage.setItem(SESSION_SIGNED_IN_KEY, 'true');
    localStorage.setItem(
        SESSION_NAME_KEY,
        normalized.firstName || normalized.name || ''
    );
    localStorage.setItem(SESSION_EMAIL_KEY, normalized.email);
    localStorage.setItem(
        SESSION_ROLE_KEY,
        normalized.role
    );

    return normalized;
}

function readAuthState() {
    if (localStorage.getItem(SESSION_SIGNED_IN_KEY) !== 'true') {
        return {
            isSignedIn: false,
            currentUser: null,
            userName: '',
            userEmail: '',
            userRole: null,
            roles: []
        };
    }

    const user = readJsonSafe(SESSION_USER_KEY);

    if (!user || typeof user !== 'object') {
        return {
            isSignedIn: false,
            currentUser: null,
            userName: '',
            userEmail: '',
            userRole: null,
            roles: []
        };
    }

    const normalized = normalizeUser(user);

    return {
        isSignedIn: true,
        currentUser: normalized,
        userName: localStorage.getItem(SESSION_NAME_KEY) ||
            normalized.firstName || normalized.name || '',
        userEmail: localStorage.getItem(SESSION_EMAIL_KEY) ||
            normalized.email || '',
        userRole: normalized.role,
        roles: normalized.roles
    };
}

export function AuthProvider({ children }) {
    const [authState, setAuthState] = useState(readAuthState);

    const refreshAuth = useCallback(() => {
        const signedIn =
            localStorage.getItem(SESSION_SIGNED_IN_KEY) === 'true';

        if (signedIn) {
            const user = readJsonSafe(SESSION_USER_KEY);

            if (user?.email) {
                const normalized = writeSession(user);
                syncUserInRegistry(normalized);
            }
        }

        setAuthState(readAuthState());
    }, []);

    const updateCurrentUser = (updates) => {
        const current = readJsonSafe(SESSION_USER_KEY);

        if (
            localStorage.getItem(SESSION_SIGNED_IN_KEY) !== 'true' ||
            !current ||
            !updates ||
            typeof updates !== 'object'
        ) {
            return false;
        }

        const updated = normalizeUser({
            ...current,
            ...updates,
            // Never accidentally discard existing roles.
            roles: [
                ...new Set([
                    ...normalizeStoredRoles(current),
                    ...(Array.isArray(updates.roles) ? updates.roles : []),
                    ...(updates.role === 'seller' ? ['seller'] : [])
                ])
            ]
        });

        writeSession(updated);
        syncUserInRegistry(updated);

        window.dispatchEvent(new Event('aisleLoginUpdated'));
        refreshAuth();

        return true;
    };

    const signup = (user) => {
        if (!user || !normalizeEmail(user.email) || !user.password) {
            return {
                success: false,
                message: 'Please provide valid registration details.'
            };
        }

        const registry = readUsersRegistry();
        const email = normalizeEmail(user.email);

        if (registry.some(item => normalizeEmail(item.email) === email)) {
            return {
                success: false,
                message: 'An account with this email already exists. Please log in instead.'
            };
        }


        const newUser = normalizeUser({
            ...user,
            email: user.email.trim(),
            roles: user.roles || ['buyer'],
            role: user.role || 'buyer',
            isSeller: (user.roles || ['buyer']).includes('seller')
        });


        registry.push(newUser);
        writeUsersRegistry(registry);
        writeSession(newUser);

        window.dispatchEvent(new Event('aisleLoginUpdated'));
        refreshAuth();

        return {
            success: true,
            user: newUser,
            role: 'buyer',
            roles: ['buyer'],
            message: `Welcome to Aisle, ${newUser.firstName || newUser.name}! Your account has been created successfully.`
        };
    };

    // Login no longer asks for an account type.
    const login = (email, password) => {
        const registry = readUsersRegistry();
        const emailKey = normalizeEmail(email);

        const user = registry.find(
            item => normalizeEmail(item.email) === emailKey
        );

        if (!user || password !== (user.password || '')) {
            return {
                success: false,
                message: 'Incorrect email or password. Please try again.'
            };
        }

        const normalized = normalizeUser(user);

        syncUserInRegistry(normalized);
        writeSession(normalized);

        window.dispatchEvent(new Event('aisleLoginUpdated'));
        refreshAuth();

        return {
            success: true,
            user: normalized,
            role: normalized.role,
            roles: normalized.roles,
            message: `Welcome back, ${normalized.firstName || normalized.name}!`
        };
    };

    const logout = () => {
        const current = readJsonSafe(SESSION_USER_KEY);

        if (current?.email) {
            syncUserInRegistry(current);
        }

        [
            SESSION_SIGNED_IN_KEY,
            SESSION_USER_KEY,
            SESSION_NAME_KEY,
            SESSION_EMAIL_KEY,
            SESSION_ROLE_KEY,
            'currentUser',
            'loggedIn'
        ].forEach(key => localStorage.removeItem(key));

        window.dispatchEvent(new Event('aisleLoginUpdated'));
        refreshAuth();
    };

    useEffect(() => {
        // Migrate old accounts without deleting their information.
        const registry = readUsersRegistry();
        writeUsersRegistry(registry);

        const handleSync = () => refreshAuth();

        window.addEventListener('storage', handleSync);
        window.addEventListener('aisleLoginUpdated', handleSync);

        return () => {
            window.removeEventListener('storage', handleSync);
            window.removeEventListener('aisleLoginUpdated', handleSync);
        };
    }, [refreshAuth]);

    const {
        isSignedIn,
        currentUser,
        userName,
        userEmail,
        userRole,
        roles
    } = authState;

    const hasRole = role => roles.includes(role);

    return (
        <AuthContext.Provider value={{
            isSignedIn,
            currentUser,
            userName,
            userEmail,
            userRole,
            roles,
            hasRole,
            isBuyer: isSignedIn && hasRole('buyer'),
            isSeller: isSignedIn && hasRole('seller'),
            login,
            signup,
            logout,
            refreshAuth,
            updateCurrentUser
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
