import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import SellerLayout from '../components/SellerLayout';
import ProductForm from '../components/ProductForm';
import { SELLER_ROUTES } from '../utils/sellerConstants';
import { useSellerIdentity } from '../utils/sellerIdentity';
import { addSellerProduct } from '../utils/sellerProductStorage';

export default function AddProduct() {
    const navigate = useNavigate();
    const toast = useToast();
    const sellerIdentity = useSellerIdentity();

    const handleSaveProduct = (sanitizedData) => {
        if (!sellerIdentity.sellerId) {
            return {
                success: false,
                error: 'Could not identify the signed-in seller. Please log in again.'
            };
        }

        const result = addSellerProduct({
            ...sanitizedData,
            sellerId: sellerIdentity.sellerId
        });

        if (!result.success) {
            return {
                success: false,
                error: result.error
            };
        }

        if (toast?.showToast) {
            toast.showToast(`"${result.product.name}" added to your catalogue.`);
        }

        return {
            success: true,
            message: `"${result.product.name}" has been saved to your inventory. You can add another piece or view it in My Products.`
        };
    };

    return (
        <SellerLayout
            eyebrow="CATALOGUE MANAGEMENT"
            title="Add New Product"
            subtitle="Create a new furniture listing for your AISLE seller inventory."
            headerActions={
                <Link to={SELLER_ROUTES.MY_PRODUCTS} className="seller-btn seller-btn--secondary">
                    View My Products
                </Link>
            }
        >
            <ProductForm
                mode="create"
                submitLabel="Save Product"
                resetOnSuccess
                onSubmit={handleSaveProduct}
                onCancel={() => navigate(SELLER_ROUTES.MY_PRODUCTS)}
            />
        </SellerLayout>
    );
}
