// src/services/salesRepsApi.ts
// ============================================================================
// Sales Representatives Module API
// Backend: /api/v1/sales_representative (10 endpoints)
// ============================================================================

import apiClient from './api';

export interface SalesRepresentative {
  id?: number;
  user_id?: number;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  region_id?: number;
  manager_id?: number;
  commission_rate?: number;
  target_amount?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SalesRegion {
  id?: number;
  name: string;
  description?: string;
  country?: string;
  territories?: string[];
  manager_id?: number;
}

export interface SalesVisit {
  id?: number;
  sales_rep_id: number;
  customer_id?: number;
  visit_date?: string;
  purpose?: string;
  outcome?: string;
  next_action?: string;
  location?: string;
  created_at?: string;
}

export interface SalesPerformance {
  id?: number;
  sales_rep_id: number;
  period?: string;
  target_amount?: number;
  achieved_amount?: number;
  achievement_percentage?: number;
  number_of_deals?: number;
  new_customers?: number;
}

export interface TeamPerformance {
  manager_id: number;
  period?: string;
  total_target?: number;
  total_achieved?: number;
  team_members: SalesPerformance[];
}

const BASE = '/sales_representative';

export const salesRepsApi = {
  // ── Representatives ───────────────────────────────────────────────────────
  createRepresentative: (data: Partial<SalesRepresentative>) =>
    apiClient.post<SalesRepresentative>(`${BASE}/sales-representatives/`, data),

  getRepresentative: (salesRepId: number) =>
    apiClient.get<SalesRepresentative>(`${BASE}/sales-representatives/${salesRepId}`),

  updateRepresentative: (salesRepId: number, data: Partial<SalesRepresentative>) =>
    apiClient.put<SalesRepresentative>(`${BASE}/sales-representatives/${salesRepId}`, data),

  // ── Regions ───────────────────────────────────────────────────────────────
  createRegion: (data: Partial<SalesRegion>) =>
    apiClient.post<SalesRegion>(`${BASE}/sales-regions/`, data),

  getRegion: (regionId: number) =>
    apiClient.get<SalesRegion>(`${BASE}/sales-regions/${regionId}`),

  // ── Visits ────────────────────────────────────────────────────────────────
  createVisit: (data: Partial<SalesVisit>) =>
    apiClient.post<SalesVisit>(`${BASE}/sales-visits/`, data),

  getVisits: (params?: {
    sales_rep_id?: number;
    customer_id?: number;
    from_date?: string;
    to_date?: string;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<SalesVisit[]>(`${BASE}/sales-visits/`, { params }),

  // ── Performance ───────────────────────────────────────────────────────────
  recordPerformance: (data: Partial<SalesPerformance>) =>
    apiClient.post<SalesPerformance>(`${BASE}/sales-performance/`, data),

  getRepPerformance: (salesRepId: number, params?: { period?: string }) =>
    apiClient.get<SalesPerformance>(`${BASE}/sales-performance/${salesRepId}`, { params }),

  getTeamPerformance: (managerId: number, params?: { period?: string }) =>
    apiClient.get<TeamPerformance>(`${BASE}/team-performance/${managerId}`, { params }),
};
