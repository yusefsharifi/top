// src/services/contractsApi.ts
// ============================================================================
// Contracts Module API
// Backend: /api/v1/contracts
// TODO: Verify backend endpoint exists — referenced in api.py but implementation
//       may not be fully deployed yet.
// ============================================================================

import apiClient from './api';

// ── Types ────────────────────────────────────────────────────────────────────

export type ContractType =
  | 'service'
  | 'sales'
  | 'purchase'
  | 'employment'
  | 'nda'
  | 'other';

export type ContractStatus =
  | 'draft'
  | 'pending_approval'
  | 'active'
  | 'expired'
  | 'terminated';

export interface Contract {
  id?: number;
  code?: string;
  title: string;
  description?: string;
  type?: ContractType;
  status?: ContractStatus;
  party_a_id?: number;
  party_a_name?: string;
  party_b_id?: number;
  party_b_name?: string;
  start_date?: string;
  end_date?: string;
  value?: number;
  currency?: string;
  payment_terms?: string;
  renewal_terms?: string;
  termination_clause?: string;
  document_url?: string;
  parent_contract_id?: number;
  is_active?: boolean;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
  approved_by?: number;
  approved_at?: string;
}

export interface ContractTemplate {
  id?: number;
  name: string;
  type?: string;
  content?: string;
  variables?: string[];
  is_active?: boolean;
  created_at?: string;
}

export interface ContractClause {
  id?: number;
  contract_id: number;
  title: string;
  content: string;
  clause_type?: string;
  is_active?: boolean;
  order_index?: number;
}

// ── API ──────────────────────────────────────────────────────────────────────

const BASE = '/contracts';

export const contractsApi = {
  // ── Contracts CRUD ────────────────────────────────────────────────────────
  getContracts: (params?: {
    status?: ContractStatus;
    type?: ContractType;
    party_id?: number;
    date_from?: string;
    date_to?: string;
    search?: string;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<Contract[]>(BASE, { params }),

  getContract: (id: number) =>
    apiClient.get<Contract>(`${BASE}/${id}`),

  createContract: (data: Partial<Contract>) =>
    apiClient.post<Contract>(BASE, data),

  updateContract: (id: number, data: Partial<Contract>) =>
    apiClient.put<Contract>(`${BASE}/${id}`, data),

  deleteContract: (id: number) =>
    apiClient.delete(`${BASE}/${id}`),

  // ── Workflow actions ───────────────────────────────────────────────────────
  approveContract: (id: number, notes?: string) =>
    apiClient.post<Contract>(`${BASE}/${id}/approve`, { notes }),

  terminateContract: (id: number, reason: string) =>
    apiClient.post<Contract>(`${BASE}/${id}/terminate`, { reason }),

  renewContract: (
    id: number,
    data?: { new_end_date?: string; value?: number; notes?: string },
  ) =>
    apiClient.post<Contract>(`${BASE}/${id}/renew`, data ?? {}),

  // ── Templates ─────────────────────────────────────────────────────────────
  getTemplates: (params?: { type?: string; is_active?: boolean }) =>
    apiClient.get<ContractTemplate[]>(`${BASE}/templates`, { params }),

  createFromTemplate: (
    templateId: number,
    data: Partial<Contract>,
  ) =>
    apiClient.post<Contract>(`${BASE}/from-template/${templateId}`, data),

  // ── Clauses ───────────────────────────────────────────────────────────────
  getClauses: (contractId: number) =>
    apiClient.get<ContractClause[]>(`${BASE}/${contractId}/clauses`),

  addClause: (contractId: number, data: Omit<ContractClause, 'id' | 'contract_id'>) =>
    apiClient.post<ContractClause>(`${BASE}/${contractId}/clauses`, data),

  updateClause: (contractId: number, clauseId: number, data: Partial<ContractClause>) =>
    apiClient.put<ContractClause>(`${BASE}/clauses/${clauseId}`, data),

  deleteClause: (contractId: number, clauseId: number) =>
    apiClient.delete(`${BASE}/clauses/${clauseId}`),

  // ── Download ──────────────────────────────────────────────────────────────
  downloadContract: (id: number) =>
    apiClient.get(`${BASE}/${id}/download`, { responseType: 'blob' }),
};
