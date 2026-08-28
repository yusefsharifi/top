// src/services/ordersApi.ts
// ============================================================================
// Orders Module API
// Backend: /api/v1/order (12 endpoints)
// ============================================================================

import apiClient from './api';

// ── Types ────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'draft'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export interface Order {
  id?: number;
  order_number?: string;
  customer_id: number;
  sales_rep_id?: number;
  status?: OrderStatus;
  total_amount?: number;
  currency?: string;
  shipping_address?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  id?: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price?: number;
  discount?: number;
  total?: number;
}

export interface OrderPayment {
  id?: number;
  order_id: number;
  amount: number;
  method?: string;
  reference?: string;
  paid_at?: string;
}

export interface OrderShipment {
  id?: number;
  order_id: number;
  tracking_number?: string;
  carrier?: string;
  shipped_at?: string;
  estimated_delivery?: string;
}

export interface OrderReturn {
  id?: number;
  order_id: number;
  reason: string;
  items?: OrderItem[];
  status?: string;
}

export interface OrderTotals {
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
}

const BASE = '/order';

export const ordersApi = {
  // ── CRUD ──────────────────────────────────────────────────────────────────
  createOrder: (data: Partial<Order>) =>
    apiClient.post<Order>(`${BASE}/orders/`, data),

  getOrder: (id: number) =>
    apiClient.get<Order>(`${BASE}/orders/${id}`),

  updateOrderStatus: (id: number, status: OrderStatus) =>
    apiClient.put<Order>(`${BASE}/orders/${id}/status`, { status }),

  // ── Items ─────────────────────────────────────────────────────────────────
  addItem: (orderId: number, data: Partial<OrderItem>) =>
    apiClient.post<OrderItem>(`${BASE}/orders/${orderId}/items/`, data),

  // ── Payments ──────────────────────────────────────────────────────────────
  addPayment: (orderId: number, data: Partial<OrderPayment>) =>
    apiClient.post<OrderPayment>(`${BASE}/orders/${orderId}/payments/`, data),

  // ── Shipments ─────────────────────────────────────────────────────────────
  addShipment: (orderId: number, data: Partial<OrderShipment>) =>
    apiClient.post<OrderShipment>(`${BASE}/orders/${orderId}/shipments/`, data),

  // ── Returns ───────────────────────────────────────────────────────────────
  createReturn: (orderId: number, data: Partial<OrderReturn>) =>
    apiClient.post<OrderReturn>(`${BASE}/orders/${orderId}/returns/`, data),

  addReturnItem: (orderId: number, returnId: number, data: Partial<OrderItem>) =>
    apiClient.post<OrderItem>(`${BASE}/orders/${orderId}/returns/${returnId}/items/`, data),

  // ── Totals & History ──────────────────────────────────────────────────────
  getTotals: (orderId: number) =>
    apiClient.get<OrderTotals>(`${BASE}/orders/${orderId}/totals`),

  getHistory: (orderId: number) =>
    apiClient.get(`${BASE}/orders/${orderId}/history`),

  // ── Filtered views ────────────────────────────────────────────────────────
  getOrdersByCustomer: (customerId: number, params?: { offset?: number; limit?: number }) =>
    apiClient.get<Order[]>(`${BASE}/customers/${customerId}/orders`, { params }),

  getOrdersBySalesRep: (salesRepId: number, params?: { offset?: number; limit?: number }) =>
    apiClient.get<Order[]>(`${BASE}/sales-reps/${salesRepId}/orders`, { params }),
};
