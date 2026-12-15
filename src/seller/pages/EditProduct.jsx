import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import SellerLayout from '../components/SellerLayout';
import ProductForm from '../components/ProductForm';
import { SELLER_ROUTES } from '../utils/sellerConstants';
import { useSellerIdentity } from '../utils/sellerIdentity';
import {
    getSellerProductById,
    updateSellerProduct
} from '../utils/sellerProductStorage';

export default function EditProduct() {
    const { productId: id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const sellerIdentity = useSellerIdentity();

    const product = useMemo(() => {
        if (!sellerIdentity.sellerId || !id) return null;
        return getSellerProductById(decodeURIComponent(id), sellerIdentity.sellerId);
    }, [id, sellerIdentity.sellerId]);

    const handleUpdateProduct = (sanitizedData) => {
        if (!sellerIdentity.sellerId || !product) {
            return {
                success: false,
                error: 'You do not have permission to edit this product.'
            };
        }

        const result = updateSellerProduct(product.id, sellerIdentity.sellerId, sanitizedData);
        if (!result.success) {
            return {
                success: false,
                error: result.error
            };
        }

        if (toast?.showToast) {
            toast.showToast(`"${result.product.name}" updated successfully.`);
        }

        navigate(SELLER_ROUTES.MY_PRODUCTS, {
            state: {
                statusMessage: `"${result.product.name}" has been updated.`
            }
        });

        return { success: true };
    };

    return (
        <SellerLayout
            eyebrow="CATALOGUE MANAGEMENT"
            title={product ? `Edit: ${product.name}` : 'Edit Product'}
            subtitle="Update pricing, availability, or details for your listed furniture piece."
            headerActions={
                <Link to={SELLER_ROUTES.MY_PRODUCTS} className="seller-btn seller-btn--secondary">
                    Back to My Products
                </Link>
            }
        >
            {!product ? (
                <section className="seller-empty-state">
                    <div className="seller-empty-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 8v4M12 16h.01" />
                        </svg>
                    </div>
                    <h2>Product not available</h2>
                    <p>
                        This product could not be found in your seller catalogue, or it belongs to
                        another seller account.
                    </p>
                    <Link to={SELLER_ROUTES.MY_PRODUCTS} className="seller-btn seller-btn--primary">
                        Return to My Products
                    </Link>
                </section>
            ) : (
                <ProductForm
                    mode="edit"
                    initialValues={{
                        name: product.name,
                        price: product.price,
                        description: product.description,
                        category: product.category,
                        room: product.room,
                        image: product.image,
                        stock: product.stock
                    }}
                    submitLabel="Save Changes"
                    resetOnSuccess={false}
                    onSubmit={handleUpdateProduct}
                    onCancel={() => navigate(SELLER_ROUTES.MY_PRODUCTS)}
                />
            )}
        </SellerLayout>
    );
}
