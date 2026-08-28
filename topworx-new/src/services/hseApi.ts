// src/services/hseApi.ts
// ============================================================================
// HSE (Health, Safety & Environment) Module API
// Backend exists at /api/v1/hse — file was added in this sprint.
// Will 404 only if backend migration has not been run yet.
// ============================================================================

import apiClient from './api';

export type IncidentType = 'injury' | 'near_miss' | 'property_damage' | 'environmental';
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IncidentStatus = 'reported' | 'investigating' | 'resolved' | 'closed';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface HSEIncident {
  id?: number;
  type: IncidentType;
  severity?: IncidentSeverity;
  location?: string;
  description: string;
  reporter_id?: number;
  status?: IncidentStatus;
  incident_date?: string;
  investigation_notes?: string;
  investigator_id?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}

export interface RiskAssessment {
  id?: number;
  title: string;
  description?: string;
  location?: string;
  risk_level?: RiskLevel;
  likelihood?: number;   // 1–5
  impact?: number;       // 1–5
  control_measures?: string;
  assessor_id?: number;
  assessment_date?: string;
  review_date?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}

export interface SafetyInspection {
  id?: number;
  title: string;
  location?: string;
  status?: string;
  inspector_id?: number;
  scheduled_date?: string;
  completed_date?: string;
  findings?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}

export interface HSEDashboard {
  total_incidents: number;
  open_incidents: number;
  critical_incidents: number;
  total_risk_assessments: number;
  high_risk_count: number;
  total_inspections: number;
  pending_inspections: number;
}

const BASE = '/hse';

export const hseApi = {
  // ── Incidents ─────────────────────────────────────────────────────────────
  getIncidents: (params?: {
    status?: IncidentStatus;
    severity?: IncidentSeverity;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<HSEIncident[]>(`${BASE}/incidents`, { params }),

  getIncident: (id: number) =>
    apiClient.get<HSEIncident>(`${BASE}/incidents/${id}`),

  reportIncident: (data: Partial<HSEIncident>) =>
    apiClient.post<HSEIncident>(`${BASE}/incidents`, data),

  updateIncident: (id: number, data: Partial<HSEIncident>) =>
    apiClient.put<HSEIncident>(`${BASE}/incidents/${id}`, data),

  startInvestigation: (
    id: number,
    data?: { investigation_notes?: string; investigator_id?: number }
  ) =>
    apiClient.post<HSEIncident>(`${BASE}/incidents/${id}/investigate`, data ?? {}),

  // ── Risk Assessments ──────────────────────────────────────────────────────
  getRiskAssessments: (params?: {
    risk_level?: RiskLevel;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<RiskAssessment[]>(`${BASE}/risk-assessments`, { params }),

  createRiskAssessment: (data: Partial<RiskAssessment>) =>
    apiClient.post<RiskAssessment>(`${BASE}/risk-assessments`, data),

  updateRiskAssessment: (id: number, data: Partial<RiskAssessment>) =>
    apiClient.put<RiskAssessment>(`${BASE}/risk-assessments/${id}`, data),

  // ── Safety Inspections ────────────────────────────────────────────────────
  getSafetyInspections: (params?: { offset?: number; limit?: number }) =>
    apiClient.get<SafetyInspection[]>(`${BASE}/inspections`, { params }),

  // ── Dashboard ─────────────────────────────────────────────────────────────
  getDashboard: () =>
    apiClient.get<HSEDashboard>(`${BASE}/dashboard`),
};
