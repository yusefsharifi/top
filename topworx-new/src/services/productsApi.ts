// src/services/productsApi.ts
// ============================================================================
// Product Catalog Module API
// Backend: /api/v1/product (18 endpoints)
// NOTE: May overlap with inventory items — this is the product catalog layer.
// ============================================================================

import apiClient from './api';

export interface Product {
  id?: number;
  name: string;
  sku?: string;
  description?: string;
  category_id?: number;
  status?: 'active' | 'inactive' | 'discontinued';
  base_price?: number;
  currency?: string;
  weight?: number;
  dimensions?: Record<string, number>;
  created_at?: string;
  updated_at?: string;
}

export interface ProductCategory {
  id?: number;
  name: string;
  parent_id?: number;
  description?: string;
}

export interface ProductVariant {
  id?: number;
  product_id: number;
  name: string;
  sku?: string;
  attributes?: Record<string, string>;
  price_adjustment?: number;
  stock?: number;
}

export interface ProductPrice {
  id?: number;
  product_id: number;
  price_list_id?: number;
  price: number;
  currency?: string;
  valid_from?: string;
  valid_to?: string;
}

export interface ProductReview {
  id?: number;
  product_id: number;
  rating: number;
  comment?: string;
  reviewer_id?: number;
  created_at?: string;
}

export interface ProductImage {
  id?: number;
  product_id: number;
  url: string;
  is_primary?: boolean;
  alt_text?: string;
}

const BASE = '/product';

export const productsApi = {
  createProduct: (data: Partial<Product>) =>
    apiClient.post<Product>(`${BASE}/products/`, data),

  getProduct: (id: number) =>
    apiClient.get<Product>(`${BASE}/products/${id}`),

  updateProduct: (id: number, data: Partial<Product>) =>
    apiClient.put<Product>(`${BASE}/products/${id}`, data),

  updateProductStatus: (id: number, status: string) =>
    apiClient.put(`${BASE}/products/${id}/status`, { status }),

  searchProducts: (params?: { q?: string; category_id?: number; status?: string }) =>
    apiClient.get<Product[]>(`${BASE}/products/search/`, { params }),

  createCategory: (data: Partial<ProductCategory>) =>
    apiClient.post<ProductCategory>(`${BASE}/product-categories/`, data),

  getCategory: (categoryId: number) =>
    apiClient.get<ProductCategory>(`${BASE}/product-categories/${categoryId}`),

  getCategoryProducts: (categoryId: number, params?: { offset?: number; limit?: number }) =>
    apiClient.get<Product[]>(`${BASE}/product-categories/${categoryId}/products/`, { params }),

  addVariant: (productId: number, data: Partial<ProductVariant>) =>
    apiClient.post<ProductVariant>(`${BASE}/products/${productId}/variants/`, data),

  getVariant: (productId: number, variantId: number) =>
    apiClient.get<ProductVariant>(`${BASE}/products/${productId}/variants/${variantId}`),

  addPrice: (productId: number, data: Partial<ProductPrice>) =>
    apiClient.post<ProductPrice>(`${BASE}/products/${productId}/prices/`, data),

  getPrices: (productId: number) =>
    apiClient.get<ProductPrice[]>(`${BASE}/products/${productId}/prices/`),

  addReview: (productId: number, data: Partial<ProductReview>) =>
    apiClient.post<ProductReview>(`${BASE}/products/${productId}/reviews/`, data),

  getReviews: (productId: number) =>
    apiClient.get<ProductReview[]>(`${BASE}/products/${productId}/reviews/`),

  addImage: (productId: number, data: Partial<ProductImage>) =>
    apiClient.post<ProductImage>(`${BASE}/products/${productId}/images/`, data),

  getImages: (productId: number) =>
    apiClient.get<ProductImage[]>(`${BASE}/products/${productId}/images/`),

  getStatistics: (productId: number) =>
    apiClient.get(`${BASE}/products/${productId}/statistics/`),

  getProductsBySalesRep: (salesRepId: number) =>
    apiClient.get<Product[]>(`${BASE}/sales-reps/${salesRepId}/products/`),
};
