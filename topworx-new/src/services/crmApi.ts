// src/services/crmApi.ts
// ============================================================================
// CRM Module API — maps exactly to backend /api/v1/crm endpoints
// ============================================================================

import apiClient from './api';

export interface Lead {
  id?: number;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  status?: string;
  score?: number;
  assigned_to?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Campaign {
  id?: number;
  name: string;
  type?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
  budget?: number;
  target_segment?: string;
  created_at?: string;
}

export interface CustomerTag {
  id?: number;
  name: string;
  color?: string;
}

export interface SocialAccount {
  id?: number;
  platform: string;
  handle?: string;
  is_active?: boolean;
}

export interface SMSSendPayload {
  recipient: string;
  message: string;
  provider?: string;
}

export interface CRMDashboard {
  total_leads: number;
  converted_leads: number;
  active_campaigns: number;
  total_interactions: number;
}

const BASE = '/crm';

export const crmApi = {
  // ── Leads ────────────────────────────────────────────────────────────────
  getLeads: (params?: {
    status?: string;
    assigned_to?: number;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<Lead[]>(`${BASE}/leads`, { params }),

  createLead: (data: Partial<Lead>) =>
    apiClient.post<Lead>(`${BASE}/leads`, data),

  getLeadPipeline: () =>
    apiClient.get<Record<string, Lead[]>>(`${BASE}/leads/pipeline`),

  getLeadForecast: () =>
    apiClient.get(`${BASE}/leads/forecast`),

  assignLead: (id: number, payload: { assigned_to: number }) =>
    apiClient.post<Lead>(`${BASE}/leads/${id}/assign`, payload),

  convertLead: (id: number, payload?: Record<string, unknown>) =>
    apiClient.post(`${BASE}/leads/${id}/convert`, payload ?? {}),

  scoreLead: (id: number) =>
    apiClient.post(`${BASE}/leads/${id}/score`),

  // ── Campaigns ────────────────────────────────────────────────────────────
  getCampaigns: (params?: { status?: string; offset?: number; limit?: number }) =>
    apiClient.get<Campaign[]>(`${BASE}/campaigns`, { params }),

  createCampaign: (data: Partial<Campaign>) =>
    apiClient.post<Campaign>(`${BASE}/campaigns`, data),

  launchCampaign: (id: number) =>
    apiClient.post(`${BASE}/campaigns/${id}/launch`),

  getCampaignPerformance: (id: number) =>
    apiClient.get(`${BASE}/campaigns/${id}/performance`),

  // ── Customers 360° ────────────────────────────────────────────────────────
  getCustomer360: (customerId: number) =>
    apiClient.get(`${BASE}/customers/360/${customerId}`),

  getCustomerSegments: () =>
    apiClient.get<{ segment: string; count: number }[]>(`${BASE}/customers/segments`),

  getCustomerInteractions: (customerId: number) =>
    apiClient.get(`${BASE}/customers/${customerId}/interactions`),

  addCustomerInteraction: (customerId: number, data: Record<string, unknown>) =>
    apiClient.post(`${BASE}/customers/${customerId}/interactions`, data),

  addCustomerTag: (customerId: number, tagId: number) =>
    apiClient.post(`${BASE}/customers/${customerId}/tags/${tagId}`),

  removeCustomerTag: (customerId: number, tagId: number) =>
    apiClient.delete(`${BASE}/customers/${customerId}/tags/${tagId}`),

  refreshCustomerScores: (customerId: number) =>
    apiClient.post(`${BASE}/customers/${customerId}/refresh-scores`),

  // ── Tags ─────────────────────────────────────────────────────────────────
  getTags: () =>
    apiClient.get<CustomerTag[]>(`${BASE}/tags`),

  createTag: (data: Partial<CustomerTag>) =>
    apiClient.post<CustomerTag>(`${BASE}/tags`, data),

  // ── Social Accounts ───────────────────────────────────────────────────────
  getSocialAccounts: () =>
    apiClient.get<SocialAccount[]>(`${BASE}/social/accounts`),

  createSocialAccount: (data: Partial<SocialAccount>) =>
    apiClient.post<SocialAccount>(`${BASE}/social/accounts`, data),

  getSocialMessages: (params?: { platform?: string; unread?: boolean }) =>
    apiClient.get(`${BASE}/social/messages`, { params }),

  replySocialMessage: (interactionId: number, payload: { content: string }) =>
    apiClient.post(`${BASE}/social/messages/${interactionId}/reply`, payload),

  // ── SMS ───────────────────────────────────────────────────────────────────
  sendSMS: (data: SMSSendPayload) =>
    apiClient.post(`${BASE}/sms/send`, data),

  sendBulkSMS: (data: { recipients: string[]; message: string; provider?: string }) =>
    apiClient.post(`${BASE}/sms/bulk`, data),

  getSMSTemplates: () =>
    apiClient.get(`${BASE}/sms/templates`),

  createSMSTemplate: (data: { name: string; content: string }) =>
    apiClient.post(`${BASE}/sms/templates`, data),

  // ── Analytics ─────────────────────────────────────────────────────────────
  getDashboard: () =>
    apiClient.get<CRMDashboard>(`${BASE}/analytics/dashboard`),
};
