
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../styles/seller-form.css';

function SellerRegistration() {
    const navigate = useNavigate();

    const {
        currentUser,
        isSignedIn,
        isSeller,
        updateCurrentUser
    } = useAuth();

    const [formData, setFormData] = useState({
        businessName: '',
        businessType: 'Individual',
        businessPhone: '',
        businessAddress: '',
        businessDescription: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (!isSignedIn || !currentUser) {
            setError('Please sign in before registering as a seller.');
            return;
        }

        if (
            !formData.businessName.trim() ||
            !formData.businessPhone.trim() ||
            !formData.businessAddress.trim() ||
            !formData.businessDescription.trim()
        ) {
            setError('Please fill in all the fields.');
            return;
        }

        if (!/^\d{10}$/.test(formData.businessPhone.trim())) {
            setError('Please enter a valid 10-digit phone number.');
            return;
        }

        setLoading(true);

        try {
            const success = updateCurrentUser({
                roles: ['buyer', 'seller'],
                role: 'seller',
                isSeller: true,
                sellerProfile: {
                    businessName: formData.businessName.trim(),
                    businessType: formData.businessType,
                    businessPhone: formData.businessPhone.trim(),
                    businessAddress: formData.businessAddress.trim(),
                    businessDescription: formData.businessDescription.trim(),
                    registeredAt: new Date().toISOString()
                }
            });

            if (success) {
                navigate('/seller/dashboard');
            } else {
                setError('Registration failed. Please try again.');
                setLoading(false);
            }
        } catch (err) {
            console.error('Seller registration failed:', err);
            setError('Something went wrong. Please try again.');
            setLoading(false);
        }
    };

    if (!isSignedIn || !currentUser) {
        return (
            <div className="seller-form-page">
                <div className="seller-form-container">
                    <h2>Sign in Required</h2>
                    <p>Please sign in to your AISLE account before registering as a seller.</p>
                    <Link to="/login" className="seller-submit-btn">
                        Sign In
                    </Link>
                </div>
            </div>
        );
    }

    if (isSeller) {
        return (
            <div className="seller-form-page">
                <div className="seller-form-container">
                    <h2>You're already a seller!</h2>
                    <p>Your seller account is already registered.</p>
                    <button
                        className="seller-submit-btn"
                        onClick={() => navigate('/seller/dashboard')}
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="seller-form-page">
            <div className="seller-form-container">

                <div className="seller-form-header">
                    <span className="seller-form-eyebrow">
                        AISLE SELLER STUDIO
                    </span>
                    <h1>Become a Seller</h1>
                    <p>
                        Turn your furniture business into something beautiful.
                        Tell us a little about your business to get started.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="seller-form-group">
                        <label>Business Name *</label>
                        <input
                            type="text"
                            name="businessName"
                            value={formData.businessName}
                            onChange={handleChange}
                            placeholder="Enter your business name"
                            required
                        />
                    </div>

                    <div className="seller-form-group">
                        <label>Business Type *</label>
                        <select
                            name="businessType"
                            value={formData.businessType}
                            onChange={handleChange}
                        >
                            <option value="Individual">Individual</option>
                            <option value="Business">Registered Business</option>
                        </select>
                    </div>

                    <div className="seller-form-group">
                        <label>Business Phone Number *</label>
                        <input
                            type="tel"
                            name="businessPhone"
                            value={formData.businessPhone}
                            onChange={handleChange}
                            maxLength="10"
                            placeholder="Enter your 10-digit phone number"
                            required
                        />
                    </div>

                    <div className="seller-form-group">
                        <label>Business Address *</label>
                        <textarea
                            name="businessAddress"
                            value={formData.businessAddress}
                            onChange={handleChange}
                            rows="3"
                            placeholder="Enter your business address"
                            required
                        />
                    </div>

                    <div className="seller-form-group">
                        <label>About Your Business *</label>
                        <textarea
                            name="businessDescription"
                            value={formData.businessDescription}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Tell customers about the furniture you sell..."
                            required
                        />
                    </div>

                    {error && (
                        <p className="seller-form-error">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="seller-submit-btn"
                        disabled={loading}
                    >
                        {loading ? 'Registering...' : 'Register as Seller'}
                    </button>
                </form>

                <p className="seller-form-footer">
                    Your existing buyer account and shopping information will remain unchanged.
                </p>
            </div>
        </div>
    );
}

export default SellerRegistration;
