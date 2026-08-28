// src/services/financeApi.ts
// ============================================================================
// Finance Module API - FIXED VERSION (Path corrections applied)
// ============================================================================

import apiClient from './api';
import {
  FiscalPeriod,
  Account,
  AccountWithBalance,
  JournalEntry,
  TrialBalance,
  IncomeStatement,
  BalanceSheet,
  InventoryValuation,
  CreateJournalEntry,
} from '../types';

const BASE = '/accounting';

export const financeApi = {
  // Fiscal periods
  getPeriods: (year?: number) =>
    apiClient.get<FiscalPeriod[]>(`${BASE}/periods`, { params: { year } }),
  
  createPeriod: (data: Partial<FiscalPeriod>) =>
    apiClient.post<FiscalPeriod>(`${BASE}/periods`, data),
  
  closePeriod: (id: number) =>
    apiClient.post<FiscalPeriod>(`${BASE}/periods/${id}/close`),

  // Accounts
  getAccounts: (params?: { type?: string; is_active?: boolean }) =>
    apiClient.get<Account[]>(`${BASE}/accounts`, { params }),
  
  getAccountTree: () =>
    apiClient.get<AccountWithBalance[]>(`${BASE}/accounts/tree`),
  
  getAccount: (id: number, asOfDate?: string) =>
    apiClient.get<AccountWithBalance>(`${BASE}/accounts/${id}`, { params: { as_of_date: asOfDate } }),
  
  createAccount: (data: Partial<Account>) =>
    apiClient.post<Account>(`${BASE}/accounts`, data),
  
  // FIXED: PUT -> PATCH
  updateAccount: (id: number, data: Partial<Account>) =>
    apiClient.patch<Account>(`${BASE}/accounts/${id}`, data),

  // Journal entries
  getJournalEntries: (params?: {
    period_id?: number;
    status?: string;
    account_id?: number;
    date_from?: string;
    date_to?: string;
  }) => apiClient.get<JournalEntry[]>(`${BASE}/journal-entries`, { params }),
  
  getJournalEntry: (id: number) =>
    apiClient.get<JournalEntry>(`${BASE}/journal-entries/${id}`),
  
  createJournalEntry: (data: CreateJournalEntry) =>
    apiClient.post<JournalEntry>(`${BASE}/journal-entries`, data),
  
  // FIXED: PUT -> PATCH
  updateJournalEntry: (id: number, data: Partial<CreateJournalEntry>) =>
    apiClient.patch<JournalEntry>(`${BASE}/journal-entries/${id}`, data),
  
  deleteJournalEntry: (id: number) =>
    apiClient.delete(`${BASE}/journal-entries/${id}`),
  
  postJournalEntry: (id: number) =>
    apiClient.post<JournalEntry>(`${BASE}/journal-entries/${id}/post`),
  
  reverseJournalEntry: (id: number, reversalDate: string) =>
    apiClient.post<JournalEntry>(`${BASE}/journal-entries/${id}/reverse`, null, {
      params: { reversal_date: reversalDate },
    }),

  // Reports
  // FIXED: Removed /reports/ prefix - backend serves directly under /accounting
  getTrialBalance: (asOfDate: string) =>
    apiClient.get<TrialBalance>(`${BASE}/trial-balance`, { params: { as_of_date: asOfDate } }),
  
  getIncomeStatement: (periodId: number) =>
    apiClient.get<IncomeStatement>(`${BASE}/income-statement`, { params: { period_id: periodId } }),
  
  getBalanceSheet: (asOfDate: string) =>
    apiClient.get<BalanceSheet>(`${BASE}/balance-sheet`, { params: { as_of_date: asOfDate } }),
  
  getInventoryValuation: (asOfDate: string) =>
    apiClient.get<InventoryValuation>(`${BASE}/inventory-valuation`, { params: { as_of_date: asOfDate } }),
  
  // FIXED: Unified aging endpoint
  getAging: (type: 'receivable' | 'payable', asOfDate: string) =>
    apiClient.get(`${BASE}/aging`, { params: { type, as_of_date: asOfDate } }),
};