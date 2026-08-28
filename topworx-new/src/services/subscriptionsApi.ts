// src/services/subscriptionsApi.ts
// ============================================================================
// Subscriptions Module API
// Backend: /api/v1/subscription (13 endpoints)
// ============================================================================

import apiClient from './api';

export type SubscriptionStatus =
  | 'active'
  | 'paused'
  | 'cancelled'
  | 'expired'
  | 'pending';

export interface Subscription {
  id?: number;
  subscription_number?: string;
  customer_id: number;
  sales_rep_id?: number;
  status?: SubscriptionStatus;
  start_date?: string;
  end_date?: string;
  billing_cycle?: 'weekly' | 'monthly' | 'quarterly' | 'annually';
  total_amount?: number;
  currency?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SubscriptionItem {
  id?: number;
  subscription_id: number;
  product_id: number;
  quantity: number;
  unit_price?: number;
  discount?: number;
  total?: number;
}

export interface SubscriptionDelivery {
  id?: number;
  subscription_id: number;
  scheduled_date?: string;
  actual_date?: string;
  status?: 'scheduled' | 'processing' | 'delivered' | 'failed' | 'skipped';
  tracking_number?: string;
  notes?: string;
}

export interface SubscriptionPayment {
  id?: number;
  subscription_id: number;
  amount: number;
  method?: string;
  reference?: string;
  paid_at?: string;
  period_start?: string;
  period_end?: string;
}

export interface SubscriptionTotals {
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  next_billing_date?: string;
}

export interface UpcomingDelivery {
  subscription_id: number;
  customer_name?: string;
  scheduled_date: string;
  items_count: number;
}

const BASE = '/subscription';

export const subscriptionsApi = {
  // ── Subscriptions CRUD ────────────────────────────────────────────────────
  createSubscription: (data: Partial<Subscription>) =>
    apiClient.post<Subscription>(`${BASE}/subscriptions/`, data),

  getSubscription: (id: number) =>
    apiClient.get<Subscription>(`${BASE}/subscriptions/${id}`),

  updateStatus: (id: number, status: SubscriptionStatus) =>
    apiClient.put<Subscription>(`${BASE}/subscriptions/${id}/status`, { status }),

  // ── Items ─────────────────────────────────────────────────────────────────
  addItem: (subscriptionId: number, data: Partial<SubscriptionItem>) =>
    apiClient.post<SubscriptionItem>(`${BASE}/subscriptions/${subscriptionId}/items/`, data),

  // ── Deliveries ────────────────────────────────────────────────────────────
  scheduleDelivery: (subscriptionId: number, data: Partial<SubscriptionDelivery>) =>
    apiClient.post<SubscriptionDelivery>(
      `${BASE}/subscriptions/${subscriptionId}/deliveries/`,
      data,
    ),

  addDeliveryItem: (
    subscriptionId: number,
    deliveryId: number,
    data: Partial<SubscriptionItem>,
  ) =>
    apiClient.post<SubscriptionItem>(
      `${BASE}/subscriptions/${subscriptionId}/deliveries/${deliveryId}/items/`,
      data,
    ),

  processDelivery: (deliveryId: number) =>
    apiClient.post(`${BASE}/subscriptions/deliveries/${deliveryId}/process`),

  getUpcomingDeliveries: (params?: { days_ahead?: number }) =>
    apiClient.get<UpcomingDelivery[]>(`${BASE}/subscriptions/upcoming-deliveries`, { params }),

  // ── Payments ──────────────────────────────────────────────────────────────
  addPayment: (subscriptionId: number, data: Partial<SubscriptionPayment>) =>
    apiClient.post<SubscriptionPayment>(
      `${BASE}/subscriptions/${subscriptionId}/payments/`,
      data,
    ),

  // ── Totals & History ──────────────────────────────────────────────────────
  getTotals: (subscriptionId: number) =>
    apiClient.get<SubscriptionTotals>(`${BASE}/subscriptions/${subscriptionId}/totals`),

  getHistory: (subscriptionId: number) =>
    apiClient.get(`${BASE}/subscriptions/${subscriptionId}/history`),

  // ── Filtered views ────────────────────────────────────────────────────────
  getByCustomer: (customerId: number, params?: { status?: SubscriptionStatus }) =>
    apiClient.get<Subscription[]>(`${BASE}/customers/${customerId}/subscriptions`, { params }),

  getBySalesRep: (salesRepId: number) =>
    apiClient.get<Subscription[]>(`${BASE}/sales-reps/${salesRepId}/subscriptions`),
};
