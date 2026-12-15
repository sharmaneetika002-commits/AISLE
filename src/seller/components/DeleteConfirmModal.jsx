import React, { useEffect } from 'react';

export default function DeleteConfirmModal({
    isOpen,
    productName,
    onCancel,
    onConfirm,
    isDeleting = false
}) {
    useEffect(() => {
        if (!isOpen) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !isDeleting) {
                onCancel();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, isDeleting, onCancel]);

    if (!isOpen) return null;

    return (
        <div
            className="seller-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="seller-delete-modal-title"
            onClick={(e) => {
                if (e.target === e.currentTarget && !isDeleting) {
                    onCancel();
                }
            }}
        >
            <div className="seller-modal-card">
                <div className="seller-modal-icon seller-modal-icon--danger" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path d="M3 6h18" />
                        <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                    </svg>
                </div>

                <h2 id="seller-delete-modal-title">Remove this product?</h2>
                <p>
                    Are you sure you want to delete{' '}
                    <strong>{productName || 'this furniture piece'}</strong>? This action removes it
                    from your inventory and cannot be undone.
                </p>

                <div className="seller-modal-actions">
                    <button
                        type="button"
                        className="seller-btn seller-btn--secondary"
                        onClick={onCancel}
                        disabled={isDeleting}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="seller-btn seller-btn--danger"
                        onClick={onConfirm}
                        disabled={isDeleting}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete Product'}
                    </button>
                </div>
            </div>
        </div>
    );
}
