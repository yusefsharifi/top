// src/services/qualityApi.ts
// ============================================================================
// Quality Module API
// TODO: Backend not implemented yet — all calls will 404 until backend is built.
//       Structure matches the new backend spec at /api/v1/quality/
// ============================================================================

import apiClient from './api';

export type InspectionStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
export type InspectionResult = 'pass' | 'fail' | 'pending';
export type AuditStatus = 'planned' | 'in_progress' | 'completed' | 'closed';
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';
export type NonConformanceStatus = 'open' | 'investigating' | 'resolved' | 'closed';

export interface QualityInspection {
  id?: number;
  type: string;
  status?: InspectionStatus;
  inspector_id?: number;
  product_id?: number;
  batch_number?: string;
  check_date?: string;
  result?: InspectionResult;
  notes?: string;
  severity_level?: SeverityLevel;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}

export interface QualityAudit {
  id?: number;
  title: string;
  audit_type: string;
  status?: AuditStatus;
  auditor_id?: number;
  scheduled_date?: string;
  completed_date?: string;
  findings?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}

export interface QualityStandard {
  id?: number;
  code: string;
  name: string;
  description?: string;
  version?: string;
  effective_date?: string;
  is_active?: boolean;
  created_at?: string;
}

export interface NonConformance {
  id?: number;
  title: string;
  description?: string;
  status?: NonConformanceStatus;
  severity_level?: SeverityLevel;
  inspection_id?: number;
  product_id?: number;
  resolution_notes?: string;
  resolved_by?: number;
  resolved_at?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}

const BASE = '/quality';

export const qualityApi = {
  // ── Inspections ───────────────────────────────────────────────────────────
  getInspections: (params?: {
    status?: InspectionStatus;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<QualityInspection[]>(`${BASE}/inspections`, { params }),

  getInspection: (id: number) =>
    apiClient.get<QualityInspection>(`${BASE}/inspections/${id}`),

  createInspection: (data: Partial<QualityInspection>) =>
    apiClient.post<QualityInspection>(`${BASE}/inspections`, data),

  updateInspection: (id: number, data: Partial<QualityInspection>) =>
    apiClient.put<QualityInspection>(`${BASE}/inspections/${id}`, data),

  // ── Audits ────────────────────────────────────────────────────────────────
  getAudits: (params?: {
    status?: AuditStatus;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<QualityAudit[]>(`${BASE}/audits`, { params }),

  createAudit: (data: Partial<QualityAudit>) =>
    apiClient.post<QualityAudit>(`${BASE}/audits`, data),

  // ── Standards ─────────────────────────────────────────────────────────────
  getStandards: (params?: { offset?: number; limit?: number }) =>
    apiClient.get<QualityStandard[]>(`${BASE}/standards`, { params }),

  // ── Non-Conformances ──────────────────────────────────────────────────────
  getNonConformances: (params?: {
    status?: NonConformanceStatus;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<NonConformance[]>(`${BASE}/non-conformances`, { params }),

  createNonConformance: (data: Partial<NonConformance>) =>
    apiClient.post<NonConformance>(`${BASE}/non-conformances`, data),

  resolveNonConformance: (id: number, resolution_notes: string) =>
    apiClient.post<NonConformance>(`${BASE}/non-conformances/${id}/resolve`, {
      resolution_notes,
    }),
};
