// src/services/customersApi.ts
// ============================================================================
// Customer Management Module API
// Backend: /api/v1/customer (17 endpoints)
// NOTE: Separate from CRM customers — dedicated customer management module.
// ============================================================================

import apiClient from './api';

// ── Types ────────────────────────────────────────────────────────────────────

export interface Customer {
  id?: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  status?: 'active' | 'inactive' | 'blocked';
  segment?: string;
  credit_limit?: number;
  balance?: number;
  sales_rep_id?: number;
  territory?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CustomerContact {
  id?: number;
  customer_id: number;
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  is_primary?: boolean;
}

export interface CustomerNote {
  id?: number;
  customer_id: number;
  content: string;
  created_by?: number;
  created_at?: string;
}

export interface CustomerActivity {
  id?: number;
  customer_id: number;
  type: string;
  description: string;
  created_by?: number;
  created_at?: string;
}

export interface CustomerSegment {
  id?: number;
  name: string;
  description?: string;
  criteria?: Record<string, unknown>;
}

export interface CustomerStats {
  total_customers: number;
  active_customers: number;
  new_this_month: number;
  total_revenue: number;
}

const BASE = '/customer';

export const customersApi = {
  // ── CRUD ──────────────────────────────────────────────────────────────────
  createCustomer: (data: Partial<Customer>) =>
    apiClient.post<Customer>(`${BASE}/customers/`, data),

  getCustomer: (id: number) =>
    apiClient.get<Customer>(`${BASE}/customers/${id}`),

  updateCustomer: (id: number, data: Partial<Customer>) =>
    apiClient.put<Customer>(`${BASE}/customers/${id}`, data),

  updateCustomerStatus: (id: number, status: string) =>
    apiClient.put(`${BASE}/customers/${id}/status`, { status }),

  searchCustomers: (params?: {
    q?: string;
    status?: string;
    segment?: string;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<Customer[]>(`${BASE}/customers/search/`, { params }),

  // ── Contacts ──────────────────────────────────────────────────────────────
  addContact: (customerId: number, data: Partial<CustomerContact>) =>
    apiClient.post<CustomerContact>(`${BASE}/customers/${customerId}/contacts/`, data),

  getContacts: (customerId: number) =>
    apiClient.get<CustomerContact[]>(`${BASE}/customers/${customerId}/contacts/`),

  // ── Notes ─────────────────────────────────────────────────────────────────
  addNote: (customerId: number, content: string) =>
    apiClient.post<CustomerNote>(`${BASE}/customers/${customerId}/notes/`, { content }),

  getNotes: (customerId: number) =>
    apiClient.get<CustomerNote[]>(`${BASE}/customers/${customerId}/notes/`),

  // ── Activities ────────────────────────────────────────────────────────────
  addActivity: (customerId: number, data: Partial<CustomerActivity>) =>
    apiClient.post<CustomerActivity>(`${BASE}/customers/${customerId}/activities/`, data),

  getActivities: (customerId: number) =>
    apiClient.get<CustomerActivity[]>(`${BASE}/customers/${customerId}/activities/`),

  // ── Statistics ────────────────────────────────────────────────────────────
  getStatistics: (customerId: number) =>
    apiClient.get<CustomerStats>(`${BASE}/customers/${customerId}/statistics/`),

  // ── Segments ──────────────────────────────────────────────────────────────
  createSegment: (data: Partial<CustomerSegment>) =>
    apiClient.post<CustomerSegment>(`${BASE}/customer-segments/`, data),

  getSegment: (segmentId: number) =>
    apiClient.get<CustomerSegment>(`${BASE}/customer-segments/${segmentId}`),

  getSegmentCustomers: (segmentId: number, params?: { offset?: number; limit?: number }) =>
    apiClient.get<Customer[]>(`${BASE}/customer-segments/${segmentId}/customers/`, { params }),

  // ── Filtered views ────────────────────────────────────────────────────────
  getCustomersBySalesRep: (salesRepId: number) =>
    apiClient.get<Customer[]>(`${BASE}/sales-reps/${salesRepId}/customers/`),

  getCustomersByTerritory: (territory: string) =>
    apiClient.get<Customer[]>(`${BASE}/territories/${territory}/customers/`),
};
