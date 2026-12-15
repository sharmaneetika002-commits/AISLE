import {
    MAX_RAW_IMAGE_BYTES,
    SELLER_CATEGORIES,
    SELLER_PRODUCTS_EVENT,
    SELLER_PRODUCTS_STORAGE_KEY,
    SELLER_ROOMS,
    TARGET_IMAGE_MAX_DIMENSION
} from './sellerConstants.js';

/**
 * Generates a unique product ID (never uses array indexes).
 */
export function generateSellerProductId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return `aisle-${crypto.randomUUID()}`;
    }
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).slice(2, 10);
    return `aisle-${timestamp}-${randomPart}`;
}

function notifySellerProductsUpdated() {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(SELLER_PRODUCTS_EVENT));
    }
}

function normalizeProductRecord(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return null;
    }

    const id = raw.id !== undefined && raw.id !== null ? String(raw.id).trim() : '';
    const sellerId = raw.sellerId !== undefined && raw.sellerId !== null ? String(raw.sellerId).trim() : '';
    if (!id || !sellerId) {
        return null;
    }

    const numericPrice = Number(raw.price);
    const numericStock = Number(raw.stock);

    return {
        id,
        sellerId,
        name: typeof raw.name === 'string' ? raw.name.trim() : '',
        price: Number.isFinite(numericPrice) ? numericPrice : 0,
        description: typeof raw.description === 'string' ? raw.description.trim() : '',

        material: typeof raw.material === 'string' ? raw.material.trim() : '',
        dimensions: typeof raw.dimensions === 'string' ? raw.dimensions.trim() : '',
        availability: typeof raw.availability === 'string' ? raw.availability.trim() : '',

        category: typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : 'Other',
        room: typeof raw.room === 'string' && raw.room.trim() ? raw.room.trim() : 'Other',
        image: typeof raw.image === 'string' ? raw.image : '',
        stock: Number.isInteger(numericStock) && numericStock >= 0 ? numericStock : 0,
        createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : new Date().toISOString(),
        updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : new Date().toISOString()
    };
}

function writeAllSellerProducts(products) {
    if (typeof window === 'undefined' || !window.localStorage) {
        return { success: false, error: 'Browser storage is unavailable in this environment.' };
    }

    try {
        localStorage.setItem(SELLER_PRODUCTS_STORAGE_KEY, JSON.stringify(products));
        notifySellerProductsUpdated();
        return { success: true, error: null };
    } catch (error) {
        const isQuotaError =
            error?.name === 'QuotaExceededError' ||
            error?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
            error?.code === 22 ||
            error?.code === 1014;

        if (isQuotaError) {
            return {
                success: false,
                error: 'Storage limit reached in your browser. Please upload a smaller image or remove unused products before saving.'
            };
        }

        return {
            success: false,
            error: 'Could not save product data to browser storage. Please try again.'
        };
    }
}

/**
 * Safely reads all seller products from localStorage.
 * Handles missing keys and corrupted JSON without throwing.
 */
export function getAllSellerProducts() {
    if (typeof window === 'undefined' || !window.localStorage) {
        return [];
    }

    try {
        const raw = localStorage.getItem(SELLER_PRODUCTS_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.map(normalizeProductRecord).filter(Boolean);
    } catch (error) {
        return [];
    }
}

/**
 * Returns only products owned by the specified sellerId.
 */
export function getProductsBySeller(sellerId) {
    const normalizedSellerId = typeof sellerId === 'string' ? sellerId.trim() : '';
    if (!normalizedSellerId) return [];

    return getAllSellerProducts().filter((product) => product.sellerId === normalizedSellerId);
}

/**
 * Returns a single product only if it exists AND belongs to sellerId.
 */
export function getSellerProductById(productId, sellerId) {
    const normalizedId = typeof productId === 'string' ? productId.trim() : '';
    const normalizedSellerId = typeof sellerId === 'string' ? sellerId.trim() : '';
    if (!normalizedId || !normalizedSellerId) return null;

    return (
        getAllSellerProducts().find(
            (product) => product.id === normalizedId && product.sellerId === normalizedSellerId
        ) || null
    );
}

/**
 * Adds a new seller product while preserving all existing products.
 */
export function addSellerProduct(product) {
    const sellerId = typeof product?.sellerId === 'string' ? product.sellerId.trim() : '';
    if (!sellerId) {
        return {
            success: false,
            product: null,
            error: 'Unable to identify the logged-in seller. Please sign in again.'
        };
    }

    const nowIso = new Date().toISOString();
    const newProduct = normalizeProductRecord({
        ...product,
        id: product?.id && String(product.id).trim() ? String(product.id).trim() : generateSellerProductId(),
        sellerId,
        createdAt: nowIso,
        updatedAt: nowIso
    });

    if (!newProduct) {
        return {
            success: false,
            product: null,
            error: 'Invalid product payload. Please check all required fields.'
        };
    }

    const existing = getAllSellerProducts();
    const updatedList = [newProduct, ...existing];
    const writeResult = writeAllSellerProducts(updatedList);

    if (!writeResult.success) {
        return {
            success: false,
            product: null,
            error: writeResult.error
        };
    }

    return {
        success: true,
        product: newProduct,
        error: null
    };
}

/**
 * Updates an existing product owned by sellerId.
 * Preserves id, sellerId, and createdAt; refreshes updatedAt.
 */
export function updateSellerProduct(productId, sellerId, updatedData) {
    const normalizedId = typeof productId === 'string' ? productId.trim() : '';
    const normalizedSellerId = typeof sellerId === 'string' ? sellerId.trim() : '';

    if (!normalizedId || !normalizedSellerId) {
        return {
            success: false,
            product: null,
            error: 'Invalid product or seller identifier.'
        };
    }

    const allProducts = getAllSellerProducts();
    const targetIndex = allProducts.findIndex((item) => item.id === normalizedId);

    if (targetIndex === -1) {
        return {
            success: false,
            product: null,
            error: 'Product not found. It may have already been removed.'
        };
    }

    const existingProduct = allProducts[targetIndex];
    if (existingProduct.sellerId !== normalizedSellerId) {
        return {
            success: false,
            product: null,
            error: 'You do not have permission to edit another seller’s product.'
        };
    }

    const merged = normalizeProductRecord({
        ...existingProduct,
        ...updatedData,
        id: existingProduct.id,
        sellerId: existingProduct.sellerId,
        createdAt: existingProduct.createdAt,
        updatedAt: new Date().toISOString()
    });

    if (!merged) {
        return {
            success: false,
            product: null,
            error: 'Updated product details are invalid.'
        };
    }

    const nextProducts = allProducts.map((item, idx) => (idx === targetIndex ? merged : item));
    const writeResult = writeAllSellerProducts(nextProducts);

    if (!writeResult.success) {
        return {
            success: false,
            product: null,
            error: writeResult.error
        };
    }

    return {
        success: true,
        product: merged,
        error: null
    };
}

/**
 * Deletes a single product only if it belongs to sellerId.
 */
export function deleteSellerProduct(productId, sellerId) {
    const normalizedId = typeof productId === 'string' ? productId.trim() : '';
    const normalizedSellerId = typeof sellerId === 'string' ? sellerId.trim() : '';

    if (!normalizedId || !normalizedSellerId) {
        return {
            success: false,
            deletedId: null,
            error: 'Invalid product or seller identifier.'
        };
    }

    const allProducts = getAllSellerProducts();
    const target = allProducts.find((item) => item.id === normalizedId);

    if (!target) {
        return {
            success: false,
            deletedId: null,
            error: 'Product not found.'
        };
    }

    if (target.sellerId !== normalizedSellerId) {
        return {
            success: false,
            deletedId: null,
            error: 'You do not have permission to delete another seller’s product.'
        };
    }

    const remaining = allProducts.filter((item) => item.id !== normalizedId);
    const writeResult = writeAllSellerProducts(remaining);

    if (!writeResult.success) {
        return {
            success: false,
            deletedId: null,
            error: writeResult.error
        };
    }

    return {
        success: true,
        deletedId: normalizedId,
        error: null
    };
}

/**
 * Validates product form inputs cleanly across Add and Edit flows.
 */
export function validateSellerProductFields(values) {
    const errors = {};

    const name = typeof values.name === 'string' ? values.name.trim() : '';
    if (!name) {
        errors.name = 'Product name is required.';
    } else if (name.length < 2) {
        errors.name = 'Product name must be at least 2 characters.';
    }

    const rawPrice = values.price;
    const price = Number(rawPrice);
    if (rawPrice === '' || rawPrice === null || rawPrice === undefined) {
        errors.price = 'Price is required.';
    } else if (!Number.isFinite(price) || price <= 0) {
        errors.price = 'Price must be greater than zero.';
    }

    const description = typeof values.description === 'string' ? values.description.trim() : '';
    if (!description) {
        errors.description = 'Description is required.';
    } else if (description.length < 10) {
        errors.description = 'Please write at least 10 characters describing the piece.';
    }

    const category = typeof values.category === 'string' ? values.category.trim() : '';
    if (!category || !SELLER_CATEGORIES.includes(category)) {
        errors.category = 'Please select a valid furniture category.';
    }

    const room = typeof values.room === 'string' ? values.room.trim() : '';
    if (!room || !SELLER_ROOMS.includes(room)) {
        errors.room = 'Please select a valid room.';
    }

    const rawStock = values.stock;
    const stockStr = rawStock === null || rawStock === undefined ? '' : String(rawStock).trim();
    const stockNum = Number(stockStr);
    if (stockStr === '') {
        errors.stock = 'Available stock is required.';
    } else if (!Number.isFinite(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
        errors.stock = 'Available stock must be a non-negative whole number.';
    }

    const image = typeof values.image === 'string' ? values.image.trim() : '';
    if (!image) {
        errors.image = 'Please upload a valid product image.';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
        sanitized: {
            name,
            price: Number.isFinite(price) ? Math.round(price * 100) / 100 : 0,
            description,

            material: typeof values.material === 'string' ? values.material.trim() : '',
            dimensions: typeof values.dimensions === 'string' ? values.dimensions.trim() : '',
            availability: typeof values.availability === 'string' ? values.availability.trim() : '',

            category,
            room,
            stock: Number.isInteger(stockNum) && stockNum >= 0 ? stockNum : 0,
            image
                }
    };
}
    

    function readFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === 'string') {
                    resolve(reader.result);
                } else {
                    reject(new Error('Could not read the selected image file.'));
                }
            };
            reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
            reader.readAsDataURL(file);
        });
    }

    function optimizeImageDataUrl(dataUrl, originalType) {
        return new Promise((resolve) => {
            if (typeof Image === 'undefined' || typeof document === 'undefined') {
                resolve(dataUrl);
                return;
            }

            const img = new Image();
            img.onload = () => {
                try {
                    const maxSide = Math.max(img.width, img.height);
                    const needsResize = maxSide > TARGET_IMAGE_MAX_DIMENSION;
                    const needsCompression = dataUrl.length > 260 * 1024;

                    if (!needsResize && !needsCompression) {
                        resolve(dataUrl);
                        return;
                    }

                    const scale = needsResize ? TARGET_IMAGE_MAX_DIMENSION / maxSide : 1;
                    const width = Math.max(1, Math.round(img.width * scale));
                    const height = Math.max(1, Math.round(img.height * scale));

                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        resolve(dataUrl);
                        return;
                    }

                    ctx.drawImage(img, 0, 0, width, height);
                    const outputMime = originalType === 'image/png' ? 'image/webp' : 'image/jpeg';
                    const compressed = canvas.toDataURL(outputMime, 0.82);

                    resolve(compressed && compressed.length < dataUrl.length ? compressed : dataUrl);
                } catch (error) {
                    resolve(dataUrl);
                }
            };
            img.onerror = () => resolve(dataUrl);
            img.src = dataUrl;
        });
    }

    /**
     * Validates and converts an uploaded image file to a storage-friendly Data URL.
     */
    export async function processProductImageFile(file) {
        if (!file) {
            return { success: false, dataUrl: '', error: 'No image file was selected.' };
        }

        if (!file.type || !file.type.startsWith('image/')) {
            return {
                success: false,
                dataUrl: '',
                error: 'Please select a valid image file (JPG, PNG, WEBP, or GIF).'
            };
        }

        if (file.size > MAX_RAW_IMAGE_BYTES) {
            return {
                success: false,
                dataUrl: '',
                error: 'Image file is too large (max 8 MB). Please choose a smaller image.'
            };
        }

        try {
            const rawDataUrl = await readFileAsDataUrl(file);
            const optimizedDataUrl = await optimizeImageDataUrl(rawDataUrl, file.type);
            return {
                success: true,
                dataUrl: optimizedDataUrl,
                error: null
            };
        } catch (error) {
            return {
                success: false,
                dataUrl: '',
                error: error?.message || 'Unable to process the selected image.'
            };
        }
    }
