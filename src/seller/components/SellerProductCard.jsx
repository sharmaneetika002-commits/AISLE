import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    SELLER_ROUTES,
    formatSellerDate,
    formatSellerPrice
} from '../utils/sellerConstants';

export default function SellerProductCard({ product, onDeleteRequest }) {
    const [imageFailed, setImageFailed] = useState(false);

    const stockCount = Number(product.stock) || 0;
    const isOutOfStock = stockCount === 0;
    const isLowStock = stockCount > 0 && stockCount <= 5;

    let stockBadgeClass = 'seller-stock-badge--in';
    let stockLabel = `${stockCount} in stock`;

    if (isOutOfStock) {
        stockBadgeClass = 'seller-stock-badge--out';
        stockLabel = 'Out of Stock';
    } else if (isLowStock) {
        stockBadgeClass = 'seller-stock-badge--low';
        stockLabel = `Low Stock (${stockCount})`;
    }

    return (
        <article className="seller-product-card">
            <div className="seller-product-media">
                {product.image && !imageFailed ? (
                    <img
                        src={product.image}
                        alt={product.name}
                        className="seller-product-img"
                        onError={() => setImageFailed(true)}
                    />
                ) : (
                    <div className="seller-product-img-fallback" aria-label="No product image">
                        <span>AISLE</span>
                    </div>
                )}

                <span className={`seller-stock-badge ${stockBadgeClass}`}>{stockLabel}</span>
            </div>

            <div className="seller-product-content">
                <div className="seller-product-tags">
                    <span className="seller-tag">{product.category}</span>
                    <span className="seller-tag seller-tag--muted">{product.room}</span>
                </div>

                <h3 className="seller-product-title" title={product.name}>
                    {product.name}
                </h3>

                {product.description && (
                    <p className="seller-product-desc">{product.description}</p>
                )}

                <div className="seller-product-meta-row">
                    <div>
                        <span className="seller-meta-label">Price</span>
                        <strong className="seller-product-price">
                            {formatSellerPrice(product.price)}
                        </strong>
                    </div>
                    <div className="seller-meta-right">
                        <span className="seller-meta-label">Added</span>
                        <span className="seller-meta-date">
                            {formatSellerDate(product.createdAt)}
                        </span>
                    </div>
                </div>

                <div className="seller-product-actions">
                    <Link
                        to={`${SELLER_ROUTES.EDIT_PRODUCT}/${encodeURIComponent(product.id)}`}
                        className="seller-btn seller-btn--secondary seller-btn--sm"
                    >
                        Edit
                    </Link>
                    <button
                        type="button"
                        className="seller-btn seller-btn--danger-outline seller-btn--sm"
                        onClick={() => onDeleteRequest(product)}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </article>
    );
}
