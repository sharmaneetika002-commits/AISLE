import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { products, money, productDetails, demoReviews } from '../data/products';
import { getAllSellerProducts } from '../seller/utils/sellerProductStorage';
import {
    SELLER_PRODUCTS_EVENT,
    SELLER_PRODUCTS_STORAGE_KEY
} from '../seller/utils/sellerConstants';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSelector, useDispatch } from 'react-redux';
import { toggleWishlist as toggleWishlistAction } from '../features/wishlist/wishlistSlice';
import '../styles/products.css';

const USER_REVIEWS_STORAGE_KEY = 'aisleUserReviews';

const readStoredUserReviews = () => {
    try {
        const raw = localStorage.getItem(USER_REVIEWS_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        return parsed;
    } catch (e) {
        return {};
    }
};
const normalizeRoom = (room = '') => {
    const value = room.toLowerCase().trim();

    const roomMap = {
        'living room': 'living',
        'living': 'living',
        'bedroom': 'bedroom',
        'dining room': 'dining',
        'dining': 'dining',
        'study room': 'study',
        'study': 'study',
        'outdoor': 'outdoor'
    };

    return roomMap[value] || value;
};

const formatLocalIsoDate = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

const formatReviewCountLabel = (allReviews = []) => {
    const total = allReviews.length;
    if (total === 0) return '';
    const userCount = allReviews.filter((item) => item.isUserSubmitted).length;
    if (userCount === 0) {
        return `${total} sample ${total === 1 ? 'review' : 'reviews'}`;
    }
    if (userCount === total) {
        return `${total} customer ${total === 1 ? 'review' : 'reviews'}`;
    }
    return `${total} reviews (${userCount} customer)`;
};

// Filter option definitions (preserving original values and labels)
const CATEGORY_OPTIONS = [
    { value: 'sofa', label: 'Sofas' },
    { value: 'bed', label: 'Beds' },
    { value: 'chair', label: 'Chairs' },
    { value: 'table', label: 'Tables' },
    { value: 'dining', label: 'Dining Tables' },
    { value: 'lamp', label: 'Lamps' },
    { value: 'storage', label: 'Storage' },
    { value: 'outdoor', label: 'Outdoor Furniture' },
];

const ROOM_OPTIONS = [
    { value: 'living', label: 'Living Room' },
    { value: 'bedroom', label: 'Bedroom' },
    { value: 'dining', label: 'Dining' },
    { value: 'study', label: 'Study' },
    { value: 'outdoor', label: 'Outdoor' },
];

const STYLE_OPTIONS = [
    { value: 'minimalist', label: 'Minimalist' },
    { value: 'modern', label: 'Modern' },
    { value: 'scandinavian', label: 'Scandinavian' },
    { value: 'boho', label: 'Boho' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'traditional', label: 'Traditional' },
];

const PRICE_OPTIONS = [
    { value: 'all', label: 'All Prices' },
    { value: 'under10', label: 'Under ₹10,000' },
    { value: '10-25', label: '₹10,000 – ₹25,000' },
    { value: '25-50', label: '₹25,000 – ₹50,000' },
    { value: 'above50', label: 'Above ₹50,000' },
];

// Maps the availability text to a CSS modifier so the status can be colour-coded.
const getAvailabilityTone = (text = '') => {
    const value = text.toLowerCase();
    if (value.startsWith('in stock')) return 'in-stock';
    if (value.startsWith('limited')) return 'limited';
    if (value.startsWith('made to order')) return 'made-to-order';
    if (value.startsWith('currently unavailable')) return 'unavailable';
    return 'unknown';
};

export default function ProductsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const { addToCart } = useCart();
    const { isSignedIn, currentUser, userName, userEmail } = useAuth();
    const { showToast } = useToast();

    const dispatch = useDispatch();

    const wishlist = useSelector(
        (state) => state.wishlist?.wishlist || []
    );

    const isWishlisted = (id) => {
        return wishlist.some(item => item.id === id);
    };

    const toggleWishlist = (product) => {
        dispatch(toggleWishlistAction(product));
    };


    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedRooms, setSelectedRooms] = useState(() => {
        const roomParam = searchParams.get('room');
        return roomParam ? [roomParam] : [];
    });
    const [selectedStyles, setSelectedStyles] = useState([]);
    const [selectedPrice, setSelectedPrice] = useState('all');
    const [sortValue, setSortValue] = useState('featured');
    const [quickViewProduct, setQuickViewProduct] = useState(null);
    const [reviewSort, setReviewSort] = useState('newest');
    const [reviewRatingFilter, setReviewRatingFilter] = useState('all');
    const [userReviewsByProduct, setUserReviewsByProduct] = useState(readStoredUserReviews);
    // Seller-added products from localStorage
const [sellerProducts, setSellerProducts] = useState(getAllSellerProducts);

// Combine original AISLE products with seller-added products
const catalogueProducts = useMemo(
    () => [...products, ...sellerProducts],
    [sellerProducts]
);

// Refresh seller products whenever the seller adds, edits or deletes a product
useEffect(() => {
    const refreshSellerProducts = () => {
        setSellerProducts(getAllSellerProducts());
    };

    window.addEventListener(SELLER_PRODUCTS_EVENT, refreshSellerProducts);

    // Also listen for changes made in another browser tab
    const handleStorage = (event) => {
        if (event.key === SELLER_PRODUCTS_STORAGE_KEY) {
            refreshSellerProducts();
        }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
        window.removeEventListener(SELLER_PRODUCTS_EVENT, refreshSellerProducts);
        window.removeEventListener('storage', handleStorage);
    };
}, []);

    // Write a Review state
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [showAuthPrompt, setShowAuthPrompt] = useState(false);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewHoverRating, setReviewHoverRating] = useState(0);
    const [reviewTitle, setReviewTitle] = useState('');
    const [reviewText, setReviewText] = useState('');
    const [reviewFormError, setReviewFormError] = useState('');
    const [reviewSubmitSuccess, setReviewSubmitSuccess] = useState('');
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const pendingWriteReviewRef = useRef(false);

    // Sync room & return-to-product params from URL search params
    useEffect(() => {
        const roomParam = searchParams.get('room');
        if (roomParam) {
            setSelectedRooms([roomParam]);
        }

        const productParam = searchParams.get('product');
        if (productParam) {
            const matchedProduct = catalogueProducts.find((p) => p.id === productParam);
            if (matchedProduct) {
                if (searchParams.get('writeReview') === '1' && isSignedIn) {
                    pendingWriteReviewRef.current = true;
                }
                setQuickViewProduct(matchedProduct);
            }
            const nextParams = new URLSearchParams(searchParams);
            nextParams.delete('product');
            nextParams.delete('writeReview');
            setSearchParams(nextParams, { replace: true });
        }
    }, [searchParams, isSignedIn, setSearchParams]);

    // Sync user-submitted reviews across tabs
    useEffect(() => {
        const handleStorage = (e) => {
            if (e.key === USER_REVIEWS_STORAGE_KEY) {
                setUserReviewsByProduct(readStoredUserReviews());
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    // Reset review composer state when switching products or signing out
    useEffect(() => {
        setReviewFormError('');
        setReviewSubmitSuccess('');
        setReviewRating(0);
        setReviewHoverRating(0);
        setReviewTitle('');
        setReviewText('');
        setShowAuthPrompt(false);
        setIsSubmittingReview(false);

        if (pendingWriteReviewRef.current && quickViewProduct && isSignedIn) {
            pendingWriteReviewRef.current = false;
            setShowReviewForm(true);
        } else {
            setShowReviewForm(false);
        }
    }, [quickViewProduct, isSignedIn]);

    // Close Quick View on Escape key
    useEffect(() => {
        if (!quickViewProduct) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setQuickViewProduct(null);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [quickViewProduct]);

    const handleCategoryChange = (val) => {
        setSelectedCategories(prev =>
            prev.includes(val) ? prev.filter(c => c !== val) : [...prev, val]
        );
    };

    const handleRoomChange = (val) => {
        setSelectedRooms(prev =>
            prev.includes(val) ? prev.filter(r => r !== val) : [...prev, val]
        );
    };

    const handleStyleChange = (val) => {
        setSelectedStyles(prev =>
            prev.includes(val) ? prev.filter(s => s !== val) : [...prev, val]
        );
    };

    const handleReset = () => {
        setSelectedCategories([]);
        setSelectedRooms([]);
        setSelectedStyles([]);
        setSelectedPrice('all');
        setSortValue('featured');
        setSearchParams({});
    };

    const filteredProducts = useMemo(() => {
        let list = catalogueProducts.filter(product => {
            // Category match
            const normalizedCategory = (product.category || '')
                .toLowerCase()
                .trim()
                .replace('dining tables', 'dining')
                .replace('outdoor furniture', 'outdoor')
                .replace('sofas', 'sofa')
                .replace('beds', 'bed')
                .replace('chairs', 'chair')
                .replace('tables', 'table')
                .replace('lamps', 'lamp');

            const categoryMatch =
                selectedCategories.length === 0 ||
                selectedCategories.includes(normalizedCategory);

            // Room match
            const roomMatch =
                selectedRooms.length === 0 ||
                selectedRooms.includes(normalizeRoom(product.room));

            // Style match
            const styleMatch =
                selectedStyles.length === 0 ||
                selectedStyles.includes(product.style);

            // Price match
            let priceMatch = true;
            if (selectedPrice === 'under10') {
                priceMatch = product.price < 10000;
            } else if (selectedPrice === '10-25') {
                priceMatch = product.price >= 10000 && product.price <= 25000;
            } else if (selectedPrice === '25-50') {
                priceMatch = product.price > 25000 && product.price <= 50000;
            } else if (selectedPrice === 'above50') {
                priceMatch = product.price > 50000;
            }

            return categoryMatch && roomMatch && styleMatch && priceMatch;
        });

        // Sorting
        if (sortValue === 'price-asc') {
            list = [...list].sort((a, b) => a.price - b.price);
        } else if (sortValue === 'price-desc') {
            list = [...list].sort((a, b) => b.price - a.price);
        } else if (sortValue === 'name-asc') {
            list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        }

        return list;
    }, [catalogueProducts, selectedCategories, selectedRooms, selectedStyles, selectedPrice, sortValue]);

    const quickViewAllReviews = useMemo(() => {
        if (!quickViewProduct) return [];
        const submitted = Array.isArray(userReviewsByProduct[quickViewProduct.id])
            ? userReviewsByProduct[quickViewProduct.id]
            : [];
        const sample = Array.isArray(demoReviews[quickViewProduct.id])
            ? demoReviews[quickViewProduct.id]
            : [];
        return [...submitted, ...sample];
    }, [quickViewProduct, userReviewsByProduct]);

    const handleWriteReviewClick = () => {
        if (!quickViewProduct) return;
        setReviewSubmitSuccess('');
        setReviewFormError('');

        if (!isSignedIn) {
            setShowReviewForm(false);
            setShowAuthPrompt((prev) => !prev);
            return;
        }

        setShowAuthPrompt(false);
        setShowReviewForm((prev) => !prev);
    };

    const handleCancelReviewForm = () => {
        setShowReviewForm(false);
        setReviewFormError('');
        setReviewRating(0);
        setReviewHoverRating(0);
        setReviewTitle('');
        setReviewText('');
    };

    const handleRedirectToLogin = () => {
        if (!quickViewProduct) {
            navigate('/login');
            return;
        }
        const redirectPath = `/products?product=${encodeURIComponent(quickViewProduct.id)}&writeReview=1`;
        navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`, {
            state: { redirectTo: redirectPath }
        });
    };

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        if (isSubmittingReview || !quickViewProduct) return;

        // Enforce authentication guard on submit
        if (!isSignedIn) {
            setShowReviewForm(false);
            setShowAuthPrompt(true);
            return;
        }

        const trimmedTitle = reviewTitle.trim();
        const trimmedText = reviewText.trim();

        if (reviewRating < 1 || reviewRating > 5) {
            setReviewFormError('Please select a star rating from 1 to 5.');
            return;
        }
        if (!trimmedTitle) {
            setReviewFormError('Please enter a review title.');
            return;
        }
        if (!trimmedText) {
            setReviewFormError('Please write your review comment before submitting.');
            return;
        }

        const reviewerName = (
            [currentUser?.firstName, currentUser?.lastName]
                .filter(Boolean)
                .join(' ')
                .trim() ||
            currentUser?.name ||
            userName ||
            'Aisle Customer'
        ).trim();
        const reviewerEmail = (userEmail || currentUser?.email || '').trim().toLowerCase();

        const existingForProduct = Array.isArray(userReviewsByProduct[quickViewProduct.id])
            ? userReviewsByProduct[quickViewProduct.id]
            : [];

        const isDuplicate = existingForProduct.some((item) => {
            const sameAuthor = reviewerEmail
                ? (item.authorEmail || '').toLowerCase() === reviewerEmail
                : (item.author || '').toLowerCase() === reviewerName.toLowerCase();
            return (
                sameAuthor &&
                item.rating === reviewRating &&
                (item.title || '').trim().toLowerCase() === trimmedTitle.toLowerCase() &&
                (item.text || '').trim().toLowerCase() === trimmedText.toLowerCase()
            );
        });

        if (isDuplicate) {
            setReviewFormError('You have already submitted this review for this product.');
            return;
        }

        setIsSubmittingReview(true);
        setReviewFormError('');

        const newReview = {
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            productId: quickViewProduct.id,
            author: reviewerName,
            authorEmail: reviewerEmail,
            rating: reviewRating,
            date: formatLocalIsoDate(),
            title: trimmedTitle,
            text: trimmedText,
            isUserSubmitted: true,
        };

        const updatedByProduct = {
            ...userReviewsByProduct,
            [quickViewProduct.id]: [newReview, ...existingForProduct],
        };

        try {
            localStorage.setItem(USER_REVIEWS_STORAGE_KEY, JSON.stringify(updatedByProduct));
        } catch (err) {
            console.error('Could not save review:', err);
        }

        setUserReviewsByProduct(updatedByProduct);
        setReviewRatingFilter('all');
        setReviewSort('newest');
        setReviewRating(0);
        setReviewHoverRating(0);
        setReviewTitle('');
        setReviewText('');
        setShowReviewForm(false);
        setReviewSubmitSuccess('Thank you! Your review has been published.');
        setIsSubmittingReview(false);

        if (showToast) {
            showToast('Review submitted');
        }
    };

    const quickViewReviews = useMemo(() => {
        let reviews = [...quickViewAllReviews];

        if (reviewRatingFilter !== 'all') {
            reviews = reviews.filter(
                review => review.rating === Number(reviewRatingFilter)
            );
        }

        if (reviewSort === 'newest') {
            reviews.sort((a, b) => new Date(b.date) - new Date(a.date));
        } else if (reviewSort === 'oldest') {
            reviews.sort((a, b) => new Date(a.date) - new Date(b.date));
        } else if (reviewSort === 'rating-high') {
            reviews.sort((a, b) => b.rating - a.rating);
        } else if (reviewSort === 'rating-low') {
            reviews.sort((a, b) => a.rating - b.rating);
        }

        return reviews;
    }, [quickViewAllReviews, reviewRatingFilter, reviewSort]);

    const quickViewAverageRating = quickViewAllReviews.length
        ? (
            quickViewAllReviews.reduce(
                (total, review) => total + review.rating,
                0
            ) / quickViewAllReviews.length
        ).toFixed(1)
        : null;

    // Details for the product currently open in Quick View (not a hook, safe before return)
    const quickViewDetails = quickViewProduct || null;

    return (
        <main>
            {/* PAGE INTRO */}
            <section className="page-intro">
                <span className="eyebrow">THE FULL CATALOGUE</span>
                <h1>All furniture</h1>
                <p>
                    Every piece we make, in one place. Filter by category, room,
                    style or budget to find exactly what your space needs.
                </p>
            </section>

            {/* PRODUCTS */}
            <section className="products" id="products">
                <div className="products-header">
                    <div>
                        <span className="eyebrow">FULL CATALOGUE</span>
                        <h2>Shop all products</h2>
                        <p id="resultText">
                            Showing {filteredProducts.length} of {catalogueProducts.length} products
                        </p>
                    </div>

                    <div className="products-header-actions">
                        <div className="sort-wrap">
                            <label htmlFor="sortSelect">Sort by</label>
                            <select
                                id="sortSelect"
                                className="sort-select"
                                value={sortValue}
                                onChange={(e) => setSortValue(e.target.value)}
                            >
                                <option value="featured">Featured</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                                <option value="name-asc">Name: A-Z</option>
                            </select>
                        </div>

                        <button id="reset" className="reset" onClick={handleReset}>
                            Reset filters
                        </button>
                    </div>
                </div>

                <div className="product-layout">
                    {/* SIDEBAR FILTERS */}
                    <aside className="filters">
                        <div className="filter-title">
                            <h3>Filter</h3>
                        </div>

                        <div className="filter-group">
                            <h4>Category</h4>
                            <div className="filter-options-list">
                                {CATEGORY_OPTIONS.map((opt) => {
                                    const isSelected = selectedCategories.includes(opt.value);
                                    return (
                                        <label
                                            key={opt.value}
                                            className={`filter-option ${isSelected ? 'is-selected' : ''}`}
                                        >
                                            <input
                                                type="checkbox"
                                                value={opt.value}
                                                className="cat-filter"
                                                checked={isSelected}
                                                onChange={() => handleCategoryChange(opt.value)}
                                            />
                                            <span className="filter-option-text">{opt.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="filter-group">
                            <h4>Room</h4>
                            <div className="filter-options-list">
                                {ROOM_OPTIONS.map((opt) => {
                                    const isSelected = selectedRooms.includes(opt.value);
                                    return (
                                        <label
                                            key={opt.value}
                                            className={`filter-option ${isSelected ? 'is-selected' : ''}`}
                                        >
                                            <input
                                                type="checkbox"
                                                value={opt.value}
                                                className="room-filter"
                                                checked={isSelected}
                                                onChange={() => handleRoomChange(opt.value)}
                                            />
                                            <span className="filter-option-text">{opt.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="filter-group">
                            <h4>Style</h4>
                            <div className="filter-options-list">
                                {STYLE_OPTIONS.map((opt) => {
                                    const isSelected = selectedStyles.includes(opt.value);
                                    return (
                                        <label
                                            key={opt.value}
                                            className={`filter-option ${isSelected ? 'is-selected' : ''}`}
                                        >
                                            <input
                                                type="checkbox"
                                                value={opt.value}
                                                className="style-filter"
                                                checked={isSelected}
                                                onChange={() => handleStyleChange(opt.value)}
                                            />
                                            <span className="filter-option-text">{opt.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="filter-group">
                            <h4>Price</h4>
                            <div className="filter-options-list">
                                {PRICE_OPTIONS.map((opt) => {
                                    const isSelected = selectedPrice === opt.value;
                                    return (
                                        <label
                                            key={opt.value}
                                            className={`filter-option ${isSelected ? 'is-selected' : ''}`}
                                        >
                                            <input
                                                type="radio"
                                                name="price"
                                                value={opt.value}
                                                className="price-filter"
                                                checked={isSelected}
                                                onChange={() => setSelectedPrice(opt.value)}
                                            />
                                            <span className="filter-option-text">{opt.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    </aside>

                    {/* PRODUCT GRID */}
                    <div className="product-grid-wrap">
                        {filteredProducts.length === 0 ? (
                            <div className="empty-state" id="emptyState">
                                <h3>No products found</h3>
                                <p>Try adjusting your filters.</p>
                            </div>
                        ) : (
                            <div className="product-grid" id="productGrid">
                                {filteredProducts.map(product => {
                                    const selected = isWishlisted(product.id);
                                    return (
                                        <article className="product-card" key={product.id}>
                                            <div
                                                className="image-wrap"
                                                onClick={() => setQuickViewProduct(product)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <img
                                                    className="product-img"
                                                    src={product.image}
                                                    alt={product.name}
                                                    loading="lazy"
                                                />
                                                {product.badge && (
                                                    <span className="product-badge">
                                                        {product.badge}
                                                    </span>
                                                )}
                                                <button
                                                    type="button"
                                                    className={`wish ${selected ? 'selected' : ''}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleWishlist(product);
                                                    }}
                                                    aria-label={`${selected ? 'Remove' : 'Add'} ${product.name} ${selected ? 'from' : 'to'} wishlist`}
                                                >
                                                    {selected ? '♥' : '♡'}
                                                </button>
                                            </div>

                                            <div className="product-info">
                                                <h2 className="product-name">{product.name}</h2>
                                                <p className="category">{product.category}</p>
                                                <p className="price">{money(product.price)}</p>
                                                {(() => {
                                                    const cardSubmitted = Array.isArray(userReviewsByProduct[product.id])
                                                        ? userReviewsByProduct[product.id]
                                                        : [];
                                                    const cardSample = Array.isArray(demoReviews[product.id])
                                                        ? demoReviews[product.id]
                                                        : [];
                                                    const cardReviews = [...cardSubmitted, ...cardSample];
                                                    const cardRating = cardReviews.length
                                                        ? (
                                                            cardReviews.reduce(
                                                                (total, review) => total + review.rating,
                                                                0
                                                            ) / cardReviews.length
                                                        ).toFixed(1)
                                                        : null;

                                                    return (
                                                        <p className="product-rating">
                                                            {cardRating
                                                                ? `★ ${cardRating} (${formatReviewCountLabel(cardReviews)})`
                                                                : 'No reviews yet'}
                                                        </p>
                                                    );
                                                })()}

                                                <div className="card-buttons">
                                                    <button
                                                        type="button"
                                                        className="add-btn"
                                                        onClick={() => addToCart(product)}
                                                    >
                                                        Add to Cart
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="view-btn"
                                                        onClick={() => toggleWishlist(product)}
                                                    >
                                                        {selected ? '♥ Saved' : '♡ Wishlist'}
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* BOTTOM CTA */}
            <section className="final-cta">
                <span className="eyebrow">STILL LOOKING?</span>
                <h2>
                    Not sure where<br />
                    <i>to start?</i>
                </h2>
                <Link to="/#categories">
                    Let Aisle Smart Match find your fit &rarr;
                </Link>
            </section>

            {/* QUICK VIEW MODAL */}
            {quickViewProduct && (
                <div
                    className="quick-view-overlay"
                    id="quickView"
                    onClick={() => setQuickViewProduct(null)}
                >
                    <div
                        className="quick-view-panel"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="qvName"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="quick-view-close"
                            aria-label="Close quick view"
                            onClick={() => setQuickViewProduct(null)}
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </button>

                        <div className="quick-view-image">
                            <div className="quick-view-image-stage">
                                <img
                                    src={quickViewProduct.image}
                                    alt={quickViewProduct.name}
                                />
                            </div>
                        </div>

                        <div className="quick-view-info">
                            <span className="quick-view-category">{quickViewProduct.category}</span>

                            <h3 id="qvName">{quickViewProduct.name}</h3>

                            <p className="quick-view-style">
                                {quickViewProduct.style
                                    ? `Style: ${quickViewProduct.style.toUpperCase()}`
                                    : 'Style not specified'}
                            </p>

                            <div className="quick-view-price-row">
                                <strong>{money(quickViewProduct.price)}</strong>

                                {quickViewAverageRating ? (
                                    <p className="quick-view-rating">
                                        <span className="quick-view-rating-star" aria-hidden="true">★</span>
                                        <span>{quickViewAverageRating} / 5</span>
                                        <span className="quick-view-rating-count">
                                            ({formatReviewCountLabel(quickViewAllReviews)})
                                        </span>
                                    </p>
                                ) : (
                                    <p className="quick-view-rating">
                                        No reviews yet
                                    </p>
                                )}
                            </div>

                            <section className="quick-view-details">
                                <h4>Product details</h4>

                                <p className="quick-view-description">
                                    {quickViewProduct.description || 'No description available.'}
                                </p>

                                <dl className="quick-view-specs">
                                    <div>
                                        <dt>Material</dt>
                                        <dd>
                                            {quickViewDetails?.material
                                                || 'Not specified in product data'}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt>Dimensions</dt>
                                        <dd>
                                            {quickViewDetails?.dimensions
                                                || 'Not specified in product data'}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt>Availability</dt>
                                        <dd
                                            className={`availability availability-${getAvailabilityTone(
                                                quickViewDetails?.availability
                                            )}`}
                                        >
                                            {quickViewDetails?.availability
                                                || 'Please contact us to confirm availability'}
                                        </dd>
                                    </div>
                                </dl>
                            </section>

                            <div className="quick-view-actions">
                                <button
                                    type="button"
                                    className="add-btn"
                                    onClick={() => addToCart(quickViewProduct)}
                                >
                                    Add to Cart
                                </button>

                                <button
                                    type="button"
                                    className={`quick-view-heart ${isWishlisted(quickViewProduct.id) ? 'active' : ''}`}
                                    onClick={() => toggleWishlist(quickViewProduct)}
                                >
                                    {isWishlisted(quickViewProduct.id)
                                        ? '♥ Wishlisted'
                                        : '♡ Wishlist'}
                                </button>
                            </div>

                            <section className="quick-view-reviews">
                                <div className="quick-view-reviews-header">
                                    <div className="quick-view-reviews-title-group">
                                        <h4>Customer reviews</h4>
                                        {quickViewAllReviews.length > 0 && (
                                            <span className="review-total-count">
                                                {quickViewReviews.length} of {quickViewAllReviews.length}
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        className="write-review-btn"
                                        onClick={handleWriteReviewClick}
                                        aria-expanded={isSignedIn ? showReviewForm : showAuthPrompt}
                                    >
                                        {isSignedIn && showReviewForm ? 'Close form' : 'Write a Review'}
                                    </button>
                                </div>

                                <p className="review-demo-note">
                                    Sample reviews shown below are fictional demo data for project
                                    presentation. Customer-submitted reviews are saved locally in
                                    this browser.
                                </p>

                                {reviewSubmitSuccess && (
                                    <div className="review-submit-success" role="status">
                                        {reviewSubmitSuccess}
                                    </div>
                                )}

                                {!isSignedIn && showAuthPrompt && (
                                    <div className="review-auth-prompt" role="alert">
                                        <p>Please sign in first to write a review.</p>
                                        <div className="review-auth-actions">
                                            <button
                                                type="button"
                                                className="review-signin-btn"
                                                onClick={handleRedirectToLogin}
                                            >
                                                Sign In
                                            </button>
                                            <button
                                                type="button"
                                                className="review-cancel-btn"
                                                onClick={() => setShowAuthPrompt(false)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {isSignedIn && showReviewForm && (
                                    <form className="review-form" onSubmit={handleReviewSubmit} noValidate>
                                        <div className="review-form-header">
                                            <h5>Write your review</h5>
                                            <span className="review-form-author">
                                                Posting as{' '}
                                                <strong>
                                                    {[currentUser?.firstName, currentUser?.lastName]
                                                        .filter(Boolean)
                                                        .join(' ')
                                                        .trim() || currentUser?.name || userName || 'Aisle Customer'}
                                                </strong>
                                            </span>
                                        </div>

                                        {reviewFormError && (
                                            <div className="review-form-error" role="alert">
                                                {reviewFormError}
                                            </div>
                                        )}

                                        <div className="review-form-field">
                                            <span className="review-form-label" id="reviewRatingLabel">
                                                Star rating
                                            </span>
                                            <div
                                                className="star-rating-input"
                                                role="radiogroup"
                                                aria-labelledby="reviewRatingLabel"
                                                onMouseLeave={() => setReviewHoverRating(0)}
                                            >
                                                {[1, 2, 3, 4, 5].map((star) => {
                                                    const activeValue = reviewHoverRating || reviewRating;
                                                    const isFilled = star <= activeValue;
                                                    const isSelected = star === reviewRating;
                                                    return (
                                                        <button
                                                            key={star}
                                                            type="button"
                                                            role="radio"
                                                            aria-checked={isSelected}
                                                            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                                                            className={`star-rating-btn ${isFilled ? 'is-filled' : ''} ${isSelected ? 'is-selected' : ''}`}
                                                            onMouseEnter={() => setReviewHoverRating(star)}
                                                            onClick={() => {
                                                                setReviewRating(star);
                                                                setReviewFormError('');
                                                            }}
                                                        >
                                                            ★
                                                        </button>
                                                    );
                                                })}
                                                <span className="star-rating-caption">
                                                    {reviewHoverRating || reviewRating
                                                        ? `${reviewHoverRating || reviewRating} out of 5 stars`
                                                        : 'Select rating'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="review-form-field">
                                            <label htmlFor="reviewTitleInput" className="review-form-label">
                                                Review title
                                            </label>
                                            <input
                                                id="reviewTitleInput"
                                                type="text"
                                                maxLength={120}
                                                placeholder="Summarize your experience"
                                                value={reviewTitle}
                                                onChange={(e) => {
                                                    setReviewTitle(e.target.value);
                                                    if (reviewFormError) setReviewFormError('');
                                                }}
                                            />
                                        </div>

                                        <div className="review-form-field">
                                            <label htmlFor="reviewCommentInput" className="review-form-label">
                                                Your review
                                            </label>
                                            <textarea
                                                id="reviewCommentInput"
                                                rows={3}
                                                maxLength={1000}
                                                placeholder="Share how this piece feels, fits, and looks in your space"
                                                value={reviewText}
                                                onChange={(e) => {
                                                    setReviewText(e.target.value);
                                                    if (reviewFormError) setReviewFormError('');
                                                }}
                                            />
                                        </div>

                                        <div className="review-form-actions">
                                            <button
                                                type="submit"
                                                className="review-submit-btn"
                                                disabled={isSubmittingReview}
                                            >
                                                {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                                            </button>
                                            <button
                                                type="button"
                                                className="review-cancel-btn"
                                                onClick={handleCancelReviewForm}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {quickViewAllReviews.length > 0 ? (
                                    <>
                                        <div className="review-controls">
                                            <label>
                                                Sort by
                                                <select
                                                    value={reviewSort}
                                                    onChange={(e) => setReviewSort(e.target.value)}
                                                >
                                                    <option value="newest">Newest first</option>
                                                    <option value="oldest">Oldest first</option>
                                                    <option value="rating-high">Highest rating</option>
                                                    <option value="rating-low">Lowest rating</option>
                                                </select>
                                            </label>

                                            <label>
                                                Rating
                                                <select
                                                    value={reviewRatingFilter}
                                                    onChange={(e) => setReviewRatingFilter(e.target.value)}
                                                >
                                                    <option value="all">All ratings</option>
                                                    <option value="5">5 stars</option>
                                                    <option value="4">4 stars</option>
                                                    <option value="3">3 stars</option>
                                                    <option value="2">2 stars</option>
                                                    <option value="1">1 star</option>
                                                </select>
                                            </label>
                                        </div>

                                        {quickViewReviews.length > 0 ? (
                                            <div className="review-list">
                                                {quickViewReviews.map((review) => (
                                                    <article
                                                        className={`review-item ${review.isUserSubmitted ? 'is-user-review' : ''}`}
                                                        key={review.id}
                                                    >
                                                        <div className="review-item-heading">
                                                            <div className="review-item-author-wrap">
                                                                <strong>{review.author}</strong>
                                                                <span
                                                                    className={`review-source-badge ${review.isUserSubmitted ? 'is-customer' : 'is-sample'}`}
                                                                >
                                                                    {review.isUserSubmitted ? 'Customer Review' : 'Sample Review'}
                                                                </span>
                                                            </div>

                                                            <time dateTime={review.date}>
                                                                {new Date(`${review.date}T00:00:00`).toLocaleDateString(
                                                                    'en-IN',
                                                                    {
                                                                        day: 'numeric',
                                                                        month: 'short',
                                                                        year: 'numeric'
                                                                    }
                                                                )}
                                                            </time>
                                                        </div>

                                                        <span
                                                            className="review-stars"
                                                            role="img"
                                                            aria-label={`${review.rating} out of 5 stars`}
                                                        >
                                                            {'★'.repeat(review.rating)}
                                                            {'☆'.repeat(5 - review.rating)}
                                                        </span>

                                                        {review.title && (
                                                            <h5 className="review-title">{review.title}</h5>
                                                        )}

                                                        <p>{review.text}</p>
                                                    </article>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="no-reviews">
                                                No reviews match this rating filter.
                                            </p>
                                        )}
                                    </>
                                ) : (
                                    <p className="no-reviews">
                                        No reviews have been added for this product yet.
                                    </p>
                                )}
                            </section>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}