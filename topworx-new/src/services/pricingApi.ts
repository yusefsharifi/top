// src/services/pricingApi.ts
// ============================================================================
// Pricing Module API
// Backend: /api/v1/pricing (10 endpoints)
// ============================================================================

import apiClient from './api';

export interface PricingRule {
  id?: number;
  name: string;
  type?: string;
  conditions?: Record<string, unknown>;
  discount_type?: 'percentage' | 'fixed';
  discount_value?: number;
  priority?: number;
  is_active?: boolean;
  start_date?: string;
  end_date?: string;
}

export interface PriceAdjustment {
  id?: number;
  rule_id?: number;
  product_id?: number;
  original_price?: number;
  adjusted_price?: number;
  effective_from?: string;
}

export interface DynamicPricing {
  id?: number;
  product_id: number;
  current_price: number;
  min_price?: number;
  max_price?: number;
  strategy?: string;
}

export interface VolumeDiscount {
  id?: number;
  product_id?: number;
  min_quantity: number;
  discount_percentage: number;
}

const BASE = '/pricing';

export const pricingApi = {
  createPricingRule: (data: Partial<PricingRule>) =>
    apiClient.post<PricingRule>(`${BASE}/pricing-rules/`, data),

  getPricingRule: (ruleId: number) =>
    apiClient.get<PricingRule>(`${BASE}/pricing-rules/${ruleId}`),

  createPriceAdjustment: (data: Partial<PriceAdjustment>) =>
    apiClient.post<PriceAdjustment>(`${BASE}/price-adjustments/`, data),

  getPriceAdjustment: (ruleId: number) =>
    apiClient.get<PriceAdjustment>(`${BASE}/price-adjustments/${ruleId}`),

  createDynamicPricing: (data: Partial<DynamicPricing>) =>
    apiClient.post<DynamicPricing>(`${BASE}/dynamic-pricing/`, data),

  updateDynamicPrice: (dynamicPricingId: number, newPrice: number) =>
    apiClient.post(`${BASE}/dynamic-pricing/${dynamicPricingId}/update-price`, { price: newPrice }),

  getDynamicPricingHistory: (dynamicPricingId: number) =>
    apiClient.get(`${BASE}/dynamic-pricing/${dynamicPricingId}/history`),

  createVolumeDiscount: (data: Partial<VolumeDiscount>) =>
    apiClient.post<VolumeDiscount>(`${BASE}/volume-discounts/`, data),

  calculatePrice: (params: {
    product_id: number;
    quantity?: number;
    customer_id?: number;
  }) =>
    apiClient.get(`${BASE}/calculate-price/`, { params }),

  getActiveDiscounts: (params?: { product_id?: number; customer_id?: number }) =>
    apiClient.get(`${BASE}/active-discounts/`, { params }),
};
