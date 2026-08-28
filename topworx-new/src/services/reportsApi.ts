// src/services/reportsApi.ts
// ============================================================================
// Reports Module API
// IMPORTANT: Backend router is mounted at /api/v1/report (SINGULAR prefix)
// All paths below are relative to that prefix via apiClient baseURL=/api/v1
//
// Fixes applied:
//  C4  - /templates/ → /report-templates/
//  H3  - Removed trailing slashes from all endpoints
//  M6  - Backend returns raw response (no wrapper), no unwrapping needed
//  FIX - updateReport now uses PUT /report/reports/{id}/status (only supported op)
//  FIX - removed exportReport (no backend endpoint exists)
//  FIX - executeReport uses POST /report/reports/{id}/data/ (with trailing slash as backend has it)
// ============================================================================

import apiClient from './api';

export interface Report {
  id?: number;
  title: string;
  type?: 'finance' | 'hr' | 'sales' | 'project' | 'custom';
  description?: string;
  query?: string;
  columns?: string[];
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ReportData {
  columns: string[];
  rows: unknown[][];
  total_rows: number;
  generated_at: string;
}

export interface ReportTemplate {
  id?: number;
  name: string;
  type?: string;
  description?: string;
  is_public?: boolean;
  created_at?: string;
}

// Backend is at /api/v1/report (singular)
const BASE = '/report';

export const reportsApi = {
  /**
   * List all reports
   * Backend: GET /api/v1/report/reports/{report_id}  (no list endpoint — use scheduled/summary)
   * Note: Backend doesn't have a plain GET /reports list; use specific report endpoints below.
   */
  getReport: (id: number) =>
    apiClient.get<Report>(`${BASE}/reports/${id}`),

  /**
   * Create new report
   * Backend: POST /api/v1/report/reports/
   */
  createReport: (data: Partial<Report>) =>
    apiClient.post<Report>(`${BASE}/reports/`, data),

  /**
   * Update report status (only supported update operation)
   * Backend: PUT /api/v1/report/reports/{id}/status
   */
  updateReportStatus: (id: number, status: string) =>
    apiClient.put<Report>(`${BASE}/reports/${id}/status`, { status }),

  /**
   * Execute/run a report and get its data
   * Backend: POST /api/v1/report/reports/{id}/data/
   */
  executeReport: (id: number, parameters?: Record<string, unknown>) =>
    apiClient.post<ReportData>(`${BASE}/reports/${id}/data/`, parameters ?? {}),

  /**
   * Get report templates
   * Backend: GET /api/v1/report/report-templates/{template_id}
   * FIXED: was /templates/ → now /report-templates/
   */
  getTemplate: (id: number) =>
    apiClient.get<ReportTemplate>(`${BASE}/report-templates/${id}`),

  /**
   * Get public report templates
   * Backend: GET /api/v1/report/report-templates/public
   */
  getPublicTemplates: () =>
    apiClient.get<ReportTemplate[]>(`${BASE}/report-templates/public`),

  /**
   * Create report from template
   * Backend: POST /api/v1/report/report-templates/
   * FIXED: was /templates/${id}/create/ → now /report-templates/
   */
  createFromTemplate: (data: Partial<Report>) =>
    apiClient.post<Report>(`${BASE}/report-templates/`, data),

  /**
   * Create report schedule
   * Backend: POST /api/v1/report/report-schedules/
   */
  createSchedule: (data: Record<string, unknown>) =>
    apiClient.post(`${BASE}/report-schedules/`, data),

  /**
   * Get report schedule
   * Backend: GET /api/v1/report/report-schedules/{schedule_id}
   */
  getSchedule: (id: number) =>
    apiClient.get(`${BASE}/report-schedules/${id}`),

  // ── Pre-built report endpoints ────────────────────────────────────────────

  /** Backend: GET /api/v1/report/reports/scheduled */
  getScheduledReports: () =>
    apiClient.get(`${BASE}/reports/scheduled`),

  /** Backend: GET /api/v1/report/reports/sales-summary */
  getSalesSummary: () =>
    apiClient.get(`${BASE}/reports/sales-summary`),

  /** Backend: GET /api/v1/report/reports/product-performance */
  getProductPerformance: () =>
    apiClient.get(`${BASE}/reports/product-performance`),

  /** Backend: GET /api/v1/report/reports/customer-analysis */
  getCustomerAnalysis: () =>
    apiClient.get(`${BASE}/reports/customer-analysis`),

  /** Backend: GET /api/v1/report/reports/sales-rep-performance */
  getSalesRepPerformance: () =>
    apiClient.get(`${BASE}/reports/sales-rep-performance`),

  /** Backend: GET /api/v1/report/reports/regional-analysis */
  getRegionalAnalysis: () =>
    apiClient.get(`${BASE}/reports/regional-analysis`),

  /** Backend: GET /api/v1/report/reports/trend-analysis */
  getTrendAnalysis: () =>
    apiClient.get(`${BASE}/reports/trend-analysis`),

  /** Backend: GET /api/v1/report/reports/inventory-analysis */
  getInventoryAnalysis: () =>
    apiClient.get(`${BASE}/reports/inventory-analysis`),
};
