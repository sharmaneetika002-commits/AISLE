import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth, DEFAULT_ROLE, isValidRole } from '../context/AuthContext';
import '../styles/login.css';

const getSafeRedirect = (value) => {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
    return trimmed;
};

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const { login } = useAuth();

    const redirectTarget =
        getSafeRedirect(searchParams.get('redirect')) ||
        getSafeRedirect(location.state?.redirectTo);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [accountType, setAccountType] = useState(DEFAULT_ROLE);
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const redirectTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        setMessage('');

        if (!isValidRole(accountType)) {
            setMessage('Please select whether to log in as a Buyer or Seller.');
            setIsSuccess(false);
            return;
        }

        if (!email.trim() || !password) {
            setMessage('Please complete the login form.');
            setIsSuccess(false);
            return;
        }

        const res = login(email, password, accountType);
        setMessage(res.message);
        setIsSuccess(Boolean(res.success));

        if (res.success) {
            const destination =
                res.role === 'seller'
                    ? (redirectTarget && redirectTarget.startsWith('/seller') ? redirectTarget : '/seller/dashboard')
                    : (redirectTarget && !redirectTarget.startsWith('/seller') ? redirectTarget : '/');

            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
            redirectTimerRef.current = setTimeout(() => {
                navigate(destination);
            }, 1000);
        }
    };

    const handleForgotPassword = (e) => {
        e.preventDefault();
        setMessage('For this demo, please create a new account if you cannot remember your password.');
        setIsSuccess(false);
    };

    return (
        <div>
            {/* HEADER */}
            <header>
                <Link to="/" className="logo">
                    AISLE
                </Link>
                <Link to="/" className="back-home">
                    <span>←</span> Back to Home
                </Link>
            </header>

            {/* LOGIN SECTION */}
            <main className="login-section">
                <div className="decor decor-one"></div>
                <div className="decor decor-two"></div>

                <div className="login-card">
                    <div className="heading">
                        <div className="small-title">Welcome Back</div>
                        <h1>Log In to Aisle</h1>
                        <p>
                            Sign in to access your account,<br />
                            orders and wishlist.
                        </p>
                    </div>

                    {message && (
                        <div
                            className="message show"
                            id="message"
                            style={{
                                background: isSuccess ? '#e6f4ea' : '#eee7dd',
                                color: isSuccess ? '#137333' : '#302721',
                                borderColor: isSuccess ? '#ceead6' : '#ded5ca'
                            }}
                        >
                            {message}
                        </div>
                    )}

                    <form id="loginForm" onSubmit={handleSubmit}>
                        <div className="role-selector-group" role="radiogroup" aria-label="Account type">
                            <span className="role-selector-label">Log In As</span>
                            <div className="role-selector">
                                <label
                                    htmlFor="loginRoleBuyer"
                                    className={`role-option ${accountType === 'buyer' ? 'selected' : ''}`}
                                >
                                    <input
                                        type="radio"
                                        id="loginRoleBuyer"
                                        name="accountType"
                                        value="buyer"
                                        checked={accountType === 'buyer'}
                                        onChange={() => setAccountType('buyer')}
                                    />
                                    <span className="role-option-header">
                                        <span className="role-option-title">Buyer</span>
                                        <span className="role-option-indicator" aria-hidden="true"></span>
                                    </span>
                                    <span className="role-option-desc">Orders, cart &amp; wishlist</span>
                                </label>

                                <label
                                    htmlFor="loginRoleSeller"
                                    className={`role-option ${accountType === 'seller' ? 'selected' : ''}`}
                                >
                                    <input
                                        type="radio"
                                        id="loginRoleSeller"
                                        name="accountType"
                                        value="seller"
                                        checked={accountType === 'seller'}
                                        onChange={() => setAccountType('seller')}
                                    />
                                    <span className="role-option-header">
                                        <span className="role-option-title">Seller</span>
                                        <span className="role-option-indicator" aria-hidden="true"></span>
                                    </span>
                                    <span className="role-option-desc">Seller dashboard &amp; listings</span>
                                </label>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="input-wrapper">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className="show-password"
                                    id="togglePassword"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <div className="forgot-row">
                            <a href="#forgot" id="forgotPassword" onClick={handleForgotPassword}>
                                Forgot password?
                            </a>
                        </div>

                        <button type="submit" className="login-btn">
                            LOG IN
                        </button>
                    </form>

                    <div className="divider">OR</div>

                    <div className="signup-text">
                        Don't have an account?
                        <Link
                            to={
                                redirectTarget
                                    ? `/signup?redirect=${encodeURIComponent(redirectTarget)}`
                                    : '/signup'
                            }
                            style={{ marginLeft: '4px' }}
                        >
                            Create one
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
