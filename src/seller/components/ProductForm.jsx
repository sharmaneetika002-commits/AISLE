import React, { useEffect, useRef, useState } from 'react';
import { SELLER_CATEGORIES, SELLER_ROOMS } from '../utils/sellerConstants';
import {
    processProductImageFile,
    validateSellerProductFields
} from '../utils/sellerProductStorage';
import '../styles/seller-form.css';

const EMPTY_VALUES = {
    name: '',
    price: '',
    description: '',
    material: '',
    dimensions: '',
    availability: '',
    category: '',
    room: '',
    image: '',
    stock: ''
};

export default function ProductForm({
    mode = 'create',
    initialValues = EMPTY_VALUES,
    onSubmit,
    onCancel,
    submitLabel = 'Save Product',
    resetOnSuccess = true
}) {
    const fileInputRef = useRef(null);

    const [values, setValues] = useState(() => ({
        ...EMPTY_VALUES,
        ...initialValues
    }));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [imageName, setImageName] = useState('');
    const [isProcessingImage, setIsProcessingImage] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (mode === 'edit' && initialValues) {
            setValues({
                ...EMPTY_VALUES,
                ...initialValues,
                price: initialValues.price ?? '',
                stock: initialValues.stock ?? ''
            });
            setErrors({});
            setFormError('');
        }
    }, [mode, initialValues]);

    const updateField = (field, nextValue) => {
        setValues((prev) => ({ ...prev, [field]: nextValue }));
        if (errors[field]) {
            setErrors((prev) => {
                const copy = { ...prev };
                delete copy[field];
                return copy;
            });
        }
        if (formError) setFormError('');
        if (successMessage) setSuccessMessage('');
    };

    const handleImageSelection = async (file) => {
        if (!file) return;

        setIsProcessingImage(true);
        setFormError('');
        setSuccessMessage('');

        const result = await processProductImageFile(file);
        setIsProcessingImage(false);

        if (!result.success) {
            setErrors((prev) => ({ ...prev, image: result.error }));
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            return;
        }

        setImageName(file.name);
        updateField('image', result.dataUrl);
    };

    const handleFileInputChange = (event) => {
        const file = event.target.files?.[0];
        handleImageSelection(file);
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer?.files?.[0];
        if (file) {
            handleImageSelection(file);
        }
    };

    const handleRemoveImage = () => {
        setImageName('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        updateField('image', '');
    };

    const handleResetForm = () => {
        setValues({ ...EMPTY_VALUES });
        setErrors({});
        setFormError('');
        setImageName('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError('');
        setSuccessMessage('');

        if (isProcessingImage) {
            setFormError('Please wait for the selected image to finish loading.');
            return;
        }

        const validation = validateSellerProductFields(values);
        if (!validation.isValid) {
            setErrors(validation.errors);
            setFormError('Please fix the highlighted fields before saving.');
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await onSubmit(validation.sanitized);
            if (!result || !result.success) {
                setFormError(result?.error || 'Could not save product. Please try again.');
                return;
            }

            if (resetOnSuccess && mode === 'create') {
                handleResetForm();
            }
            if (result.message) {
                setSuccessMessage(result.message);
            }
        } catch (error) {
            setFormError(error?.message || 'An unexpected error occurred while saving.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form className="seller-form-card" onSubmit={handleSubmit} noValidate>
            {successMessage && (
                <div className="seller-alert seller-alert--success" role="status">
                    <span>{successMessage}</span>
                </div>
            )}

            {formError && (
                <div className="seller-alert seller-alert--error" role="alert">
                    <span>{formError}</span>
                </div>
            )}

            <div className="seller-form-grid">
                <div className="seller-form-main">
                    <div className="seller-field">
                        <label htmlFor="seller-product-name">
                            Product Name <span className="seller-required">*</span>
                        </label>
                        <input
                            id="seller-product-name"
                            type="text"
                            placeholder="e.g., Oslo 3-Seater Linen Sofa"
                            value={values.name}
                            onChange={(e) => updateField('name', e.target.value)}
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? 'seller-error-name' : undefined}
                        />
                        {errors.name && (
                            <p id="seller-error-name" className="seller-field-error">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className="seller-field-row">
                        <div className="seller-field">
                            <label htmlFor="seller-product-price">
                                Price (₹ INR) <span className="seller-required">*</span>
                            </label>
                            <input
                                id="seller-product-price"
                                type="number"
                                min="1"
                                step="any"
                                inputMode="decimal"
                                placeholder="e.g., 48500"
                                value={values.price}
                                onChange={(e) => updateField('price', e.target.value)}
                                aria-invalid={Boolean(errors.price)}
                                aria-describedby={errors.price ? 'seller-error-price' : undefined}
                            />
                            {errors.price && (
                                <p id="seller-error-price" className="seller-field-error">
                                    {errors.price}
                                </p>
                            )}
                        </div>

                        <div className="seller-field">
                            <label htmlFor="seller-product-stock">
                                Available Stock <span className="seller-required">*</span>
                            </label>
                            <input
                                id="seller-product-stock"
                                type="number"
                                min="0"
                                step="1"
                                inputMode="numeric"
                                placeholder="e.g., 12"
                                value={values.stock}
                                onChange={(e) => updateField('stock', e.target.value)}
                                aria-invalid={Boolean(errors.stock)}
                                aria-describedby={errors.stock ? 'seller-error-stock' : undefined}
                            />
                            {errors.stock && (
                                <p id="seller-error-stock" className="seller-field-error">
                                    {errors.stock}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="seller-field-row">
                        <div className="seller-field">
                            <label htmlFor="seller-product-category">
                                Category <span className="seller-required">*</span>
                            </label>
                            <select
                                id="seller-product-category"
                                value={values.category}
                                onChange={(e) => updateField('category', e.target.value)}
                                aria-invalid={Boolean(errors.category)}
                                aria-describedby={errors.category ? 'seller-error-category' : undefined}
                            >
                                <option value="">Select category</option>
                                {SELLER_CATEGORIES.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                            {errors.category && (
                                <p id="seller-error-category" className="seller-field-error">
                                    {errors.category}
                                </p>
                            )}
                        </div>

                        <div className="seller-field">
                            <label htmlFor="seller-product-room">
                                Room <span className="seller-required">*</span>
                            </label>
                            <select
                                id="seller-product-room"
                                value={values.room}
                                onChange={(e) => updateField('room', e.target.value)}
                                aria-invalid={Boolean(errors.room)}
                                aria-describedby={errors.room ? 'seller-error-room' : undefined}
                            >
                                <option value="">Select room</option>
                                {SELLER_ROOMS.map((room) => (
                                    <option key={room} value={room}>
                                        {room}
                                    </option>
                                ))}
                            </select>
                            {errors.room && (
                                <p id="seller-error-room" className="seller-field-error">
                                    {errors.room}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="seller-field">
                        <label htmlFor="seller-product-description">
                            Description <span className="seller-required">*</span>
                        </label>
                        <textarea
                            id="seller-product-description"
                            rows="5"
                            placeholder="Describe materials, craftsmanship, dimensions, and care..."
                            value={values.description}
                            onChange={(e) => updateField('description', e.target.value)}
                            aria-invalid={Boolean(errors.description)}
                            aria-describedby={errors.description ? 'seller-error-description' : undefined}
                        />
                        {errors.description && (
                            <p id="seller-error-description" className="seller-field-error">
                                {errors.description}
                            </p>
                        )}
                    </div>
                    <div className="seller-field-row">
                        <div className="seller-field">
                            <label htmlFor="seller-product-material">
                                Material <span className="seller-optional">(Optional)</span>
                            </label>
                            <input
                                id="seller-product-material"
                                type="text"
                                placeholder="e.g., Solid teak wood, velvet"
                                value={values.material}
                                onChange={(e) => updateField('material', e.target.value)}
                            />
                        </div>

                        <div className="seller-field">
                            <label htmlFor="seller-product-dimensions">
                                Dimensions <span className="seller-optional">(Optional)</span>
                            </label>
                            <input
                                id="seller-product-dimensions"
                                type="text"
                                placeholder="e.g., 75 × 60 × 85 cm"
                                value={values.dimensions}
                                onChange={(e) => updateField('dimensions', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="seller-field">
                        <label htmlFor="seller-product-availability">
                            Availability Details <span className="seller-optional">(Optional)</span>
                        </label>
                        <input
                            id="seller-product-availability"
                            type="text"
                            placeholder="e.g., Ready to ship, Made to order"
                            value={values.availability}
                            onChange={(e) => updateField('availability', e.target.value)}
                        />
                    </div>
                </div>

                <div className="seller-form-media">
                    <div className="seller-field">
                        <label htmlFor="seller-product-image">
                            Product Image <span className="seller-required">*</span>
                        </label>

                        <input
                            ref={fileInputRef}
                            id="seller-product-image"
                            type="file"
                            accept="image/*"
                            className="seller-file-input-hidden"
                            onChange={handleFileInputChange}
                        />

                        {values.image ? (
                            <div className="seller-image-preview-box">
                                <img
                                    src={values.image}
                                    alt={values.name || 'Product preview'}
                                    className="seller-image-preview"
                                />
                                <div className="seller-image-preview-footer">
                                    <span className="seller-image-filename">
                                        {imageName || 'Current product image'}
                                    </span>
                                    <div className="seller-image-preview-actions">
                                        <button
                                            type="button"
                                            className="seller-btn seller-btn--secondary seller-btn--sm"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            Replace
                                        </button>
                                        <button
                                            type="button"
                                            className="seller-btn seller-btn--danger-outline seller-btn--sm"
                                            onClick={handleRemoveImage}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div
                                className={`seller-upload-dropzone ${isDragging ? 'seller-upload-dropzone--dragging' : ''} ${errors.image ? 'seller-upload-dropzone--error' : ''}`}
                                onClick={() => fileInputRef.current?.click()}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        fileInputRef.current?.click();
                                    }
                                }}
                            >
                                <div className="seller-upload-icon" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="17 8 12 3 7 8" />
                                        <line x1="12" y1="3" x2="12" y2="15" />
                                    </svg>
                                </div>
                                <p className="seller-upload-title">
                                    {isProcessingImage ? 'Optimizing image...' : 'Upload product photo'}
                                </p>
                                <p className="seller-upload-hint">
                                    Click to browse or drag &amp; drop (JPG, PNG, WEBP up to 8 MB)
                                </p>
                            </div>
                        )}

                        {errors.image && (
                            <p id="seller-error-image" className="seller-field-error">
                                {errors.image}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div className="seller-form-actions">
                <button
                    type="button"
                    className="seller-btn seller-btn--secondary"
                    onClick={onCancel}
                    disabled={isSubmitting}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="seller-btn seller-btn--primary"
                    disabled={isSubmitting || isProcessingImage}
                >
                    {isSubmitting ? 'Saving...' : submitLabel}
                </button>
            </div>
        </form>
    );
}
