// src/services/budgetApi.ts
// ============================================================================
// Operational / Project Budget Module API
// Backend: /api/v1/budget
//
// IMPORTANT DISTINCTION:
//   Accounting/financial budgets  → financeApi.ts  via /accounting/budgets
//   This file covers operational & project budgeting via /budget
//
// TODO: Verify backend endpoint exists — referenced in api.py but implementation
//       may not be fully deployed yet.
// ============================================================================

import apiClient from './api';

// ── Types ────────────────────────────────────────────────────────────────────

export type BudgetType = 'project' | 'department' | 'operational' | 'capital';

export type BudgetStatus =
  | 'draft'
  | 'approved'
  | 'active'
  | 'closed'
  | 'cancelled';

export interface Budget {
  id?: number;
  name: string;
  description?: string;
  type?: BudgetType;
  status?: BudgetStatus;
  fiscal_year?: number;
  total_amount: number;
  spent_amount?: number;
  remaining_amount?: number;
  currency?: string;
  start_date?: string;
  end_date?: string;
  department_id?: number;
  project_id?: number;
  cost_center_id?: number;
  manager_id?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  approved_by?: number;
  approved_at?: string;
}

export interface BudgetLine {
  id?: number;
  budget_id: number;
  account_code?: string;
  category?: string;
  description?: string;
  allocated_amount: number;
  spent_amount?: number;
  remaining_amount?: number;
  notes?: string;
}

export interface BudgetVarianceLine {
  line_id: number;
  category: string;
  allocated: number;
  spent: number;
  variance: number;
}

export interface BudgetVariance {
  budget_id: number;
  total_allocated: number;
  total_spent: number;
  total_remaining: number;
  variance_percentage: number;
  lines: BudgetVarianceLine[];
}

export interface BudgetDashboard {
  total_budgets: number;
  active_budgets: number;
  total_allocated: number;
  total_spent: number;
  total_remaining: number;
  over_budget_count: number;
}

export interface BudgetTransferPayload {
  from_line_id: number;
  to_line_id: number;
  amount: number;
  notes?: string;
}

// ── API ──────────────────────────────────────────────────────────────────────

const BASE = '/budget';

export const budgetApi = {
  // ── Budgets CRUD ──────────────────────────────────────────────────────────
  getBudgets: (params?: {
    type?: BudgetType;
    status?: BudgetStatus;
    fiscal_year?: number;
    department_id?: number;
    project_id?: number;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<Budget[]>(BASE, { params }),

  getBudget: (id: number) =>
    apiClient.get<Budget & { lines: BudgetLine[] }>(`${BASE}/${id}`),

  createBudget: (data: Partial<Budget> & { lines?: Partial<BudgetLine>[] }) =>
    apiClient.post<Budget>(`${BASE}`, data),

  updateBudget: (id: number, data: Partial<Budget>) =>
    apiClient.put<Budget>(`${BASE}/${id}`, data),

  deleteBudget: (id: number) =>
    apiClient.delete(`${BASE}/${id}`),

  // ── Workflow actions ───────────────────────────────────────────────────────
  submitForApproval: (id: number, notes?: string) =>
    apiClient.post<Budget>(`${BASE}/${id}/submit`, { notes }),

  approveBudget: (id: number, notes?: string) =>
    apiClient.post<Budget>(`${BASE}/${id}/approve`, { notes }),

  closeBudget: (id: number, notes?: string) =>
    apiClient.post<Budget>(`${BASE}/${id}/close`, { notes }),

  // ── Budget Lines ──────────────────────────────────────────────────────────
  getBudgetLines: (budgetId: number) =>
    apiClient.get<BudgetLine[]>(`${BASE}/${budgetId}/lines`),

  updateBudgetLines: (budgetId: number, lines: Partial<BudgetLine>[]) =>
    apiClient.put<BudgetLine[]>(`${BASE}/${budgetId}/lines`, { lines }),

  // ── Analysis ──────────────────────────────────────────────────────────────
  getBudgetVariance: (id: number) =>
    apiClient.get<BudgetVariance>(`${BASE}/${id}/variance`),

  transferBudget: (id: number, payload: BudgetTransferPayload) =>
    apiClient.post<{ detail: string }>(`${BASE}/${id}/transfer`, payload),

  // ── Dashboard ─────────────────────────────────────────────────────────────
  getDashboard: (params?: { fiscal_year?: number; department_id?: number }) =>
    apiClient.get<BudgetDashboard>(`${BASE}/dashboard`, { params }),
};
