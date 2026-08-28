// ============================================================================
// Finance Module — Frontend Integration Guide
// TOP WorX ERP System | React + TypeScript + MUI v5
// ============================================================================

// ─────────────────────────────────────────────────────────────────────────────
// 1. TypeScript Interfaces (match Pydantic schemas)
// ─────────────────────────────────────────────────────────────────────────────

// src/types/finance.ts

export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type AccountSubtype =
  | 'cash' | 'bank' | 'accounts_receivable' | 'inventory' | 'prepaid'
  | 'fixed_asset' | 'accumulated_depreciation' | 'other_asset'
  | 'accounts_payable' | 'accrued_expense' | 'tax_payable' | 'other_liability'
  | 'capital' | 'retained_earnings'
  | 'sales' | 'other_income'
  | 'cogs' | 'salary' | 'rent' | 'utilities' | 'depreciation_exp'
  | 'other_expense' | 'inventory_adjustment';

export type JournalEntryStatus = 'draft' | 'posted' | 'reversed';
export type FiscalPeriodStatus = 'open' | 'closed' | 'adjusting';
export type ReferenceType = 'inventory' | 'invoice' | 'payment' | 'manual' | 'payroll' | 'depreciation' | 'period_close';

export interface FiscalPeriod {
  id: number;
  name: string;
  nameFa: string | null;
  startDate: string;   // ISO date
  endDate: string;
  year: number;
  quarter: number | null;
  status: FiscalPeriodStatus;
}

export interface Account {
  id: number;
  code: string;
  name: string;
  nameFa: string | null;
  type: AccountType;
  subtype: AccountSubtype | null;
  parentId: number | null;
  path: string | null;
  depth: number;
  isBankAccount: boolean;
  allowDirectPosting: boolean;
  isActive: boolean;
  currency: string;
}

export interface AccountWithBalance extends Account {
  totalDebit: string;   // Decimal as string
  totalCredit: string;
  balance: string;      // signed per normal balance
  children?: AccountWithBalance[];
}

export interface JournalEntryLine {
  id: number;
  journalEntryId: number;
  accountId: number;
  accountCode?: string;
  accountName?: string;
  debit: string | null;
  credit: string | null;
  description: string | null;
  costCenter: string | null;
  contactId: number | null;
  contactType: 'customer' | 'vendor' | null;
}

export interface JournalEntry {
  id: number;
  entryNumber: string;
  entryDate: string;
  periodId: number;
  referenceType: ReferenceType;
  referenceId: number | null;
  description: string;
  descriptionFa: string | null;
  totalDebit: string;
  totalCredit: string;
  status: JournalEntryStatus;
  isReversingEntry: boolean;
  reversedEntryId: number | null;
  postedById: number | null;
  postedAt: string | null;
  lines: JournalEntryLine[];
}

// ── Reports ──────────────────────────────────────────────────────────────────

export interface AccountBalance {
  accountId: number;
  code: string;
  name: string;
  nameFa: string | null;
  type: AccountType;
  depth: number;
  totalDebit: string;
  totalCredit: string;
  balance: string;
}

export interface TrialBalance {
  asOfDate: string;
  rows: AccountBalance[];
  grandTotalDebit: string;
  grandTotalCredit: string;
  isBalanced: boolean;
}

export interface IncomeStatementRow {
  accountId: number;
  code: string;
  name: string;
  nameFa: string | null;
  amount: string;
}

export interface IncomeStatement {
  periodStart: string;
  periodEnd: string;
  revenue: IncomeStatementRow[];
  cogs: IncomeStatementRow[];
  operatingExpenses: IncomeStatementRow[];
  totalRevenue: string;
  totalCogs: string;
  grossProfit: string;
  totalOperatingExpenses: string;
  netIncome: string;
}

export interface BalanceSheetSection {
  accounts: AccountBalance[];
  total: string;
}

export interface BalanceSheet {
  asOfDate: string;
  assets: BalanceSheetSection;
  liabilities: BalanceSheetSection;
  equity: BalanceSheetSection;
  totalAssets: string;
  totalLiabilitiesAndEquity: string;
  isBalanced: boolean;
}

export interface InventoryValuationRow {
  itemId: number;
  sku: string;
  itemName: string;
  quantityOnHand: string;
  unitCost: string;
  totalValue: string;
}

export interface InventoryValuation {
  asOfDate: string;
  items: InventoryValuationRow[];
  totalPhysicalValue: string;
  glAccountBalance: string;
  variance: string;
  isReconciled: boolean;
}

// ── Request types ─────────────────────────────────────────────────────────────

export interface CreateJournalEntryLine {
  accountId: number;
  debit?: string;
  credit?: string;
  description?: string;
  costCenter?: string;
}

export interface CreateJournalEntry {
  entryDate: string;
  periodId: number;
  referenceType?: ReferenceType;
  description: string;
  descriptionFa?: string;
  lines: CreateJournalEntryLine[];
}


// ─────────────────────────────────────────────────────────────────────────────
// 2. API Client
// ─────────────────────────────────────────────────────────────────────────────

// src/services/financeApi.ts

import axios from 'axios';

const BASE = '/api/v1/finance';

export const financeApi = {
  // Fiscal periods
  getPeriods: (year?: number) =>
    axios.get<FiscalPeriod[]>(`${BASE}/periods`, { params: { year } }),
  createPeriod: (data: Partial<FiscalPeriod>) =>
    axios.post<FiscalPeriod>(`${BASE}/periods`, data),
  closePeriod: (id: number) =>
    axios.post<FiscalPeriod>(`${BASE}/periods/${id}/close`),

  // Accounts
  getAccounts: (params?: { type?: AccountType; is_active?: boolean }) =>
    axios.get<Account[]>(`${BASE}/accounts`, { params }),
  getAccountTree: () =>
    axios.get<AccountWithBalance[]>(`${BASE}/accounts/tree`),
  getAccount: (id: number, asOfDate?: string) =>
    axios.get<AccountWithBalance>(`${BASE}/accounts/${id}`, { params: { as_of_date: asOfDate } }),
  createAccount: (data: Partial<Account>) =>
    axios.post<Account>(`${BASE}/accounts`, data),
  updateAccount: (id: number, data: Partial<Account>) =>
    axios.put<Account>(`${BASE}/accounts/${id}`, data),

  // Journal entries
  getJournalEntries: (params?: {
    period_id?: number;
    status?: JournalEntryStatus;
    account_id?: number;
    date_from?: string;
    date_to?: string;
  }) => axios.get<JournalEntry[]>(`${BASE}/journal-entries`, { params }),
  getJournalEntry: (id: number) =>
    axios.get<JournalEntry>(`${BASE}/journal-entries/${id}`),
  createJournalEntry: (data: CreateJournalEntry) =>
    axios.post<JournalEntry>(`${BASE}/journal-entries`, data),
  updateJournalEntry: (id: number, data: Partial<CreateJournalEntry>) =>
    axios.put<JournalEntry>(`${BASE}/journal-entries/${id}`, data),
  deleteJournalEntry: (id: number) =>
    axios.delete(`${BASE}/journal-entries/${id}`),
  postJournalEntry: (id: number) =>
    axios.post<JournalEntry>(`${BASE}/journal-entries/${id}/post`),
  reverseJournalEntry: (id: number, reversalDate: string) =>
    axios.post<JournalEntry>(`${BASE}/journal-entries/${id}/reverse`, null, {
      params: { reversal_date: reversalDate },
    }),

  // Reports
  getTrialBalance: (asOfDate: string) =>
    axios.get<TrialBalance>(`${BASE}/reports/trial-balance`, { params: { as_of_date: asOfDate } }),
  getIncomeStatement: (periodId: number) =>
    axios.get<IncomeStatement>(`${BASE}/reports/income-statement`, { params: { period_id: periodId } }),
  getBalanceSheet: (asOfDate: string) =>
    axios.get<BalanceSheet>(`${BASE}/reports/balance-sheet`, { params: { as_of_date: asOfDate } }),
  getInventoryValuation: (asOfDate: string) =>
    axios.get<InventoryValuation>(`${BASE}/reports/inventory-valuation`, { params: { as_of_date: asOfDate } }),
  getAgingReceivable: (asOfDate: string) =>
    axios.get(`${BASE}/reports/aging-receivable`, { params: { as_of_date: asOfDate } }),
  getAgingPayable: (asOfDate: string) =>
    axios.get(`${BASE}/reports/aging-payable`, { params: { as_of_date: asOfDate } }),
};


// ─────────────────────────────────────────────────────────────────────────────
// 3. React Query Hooks
// ─────────────────────────────────────────────────────────────────────────────

// src/hooks/useFinance.ts

import { useMutation, useQuery, useQueryClient } from 'react-query';

const KEYS = {
  periods: ['finance', 'periods'],
  accounts: (params?: object) => ['finance', 'accounts', params],
  accountTree: ['finance', 'accounts', 'tree'],
  account: (id: number) => ['finance', 'accounts', id],
  journalEntries: (params?: object) => ['finance', 'journal-entries', params],
  journalEntry: (id: number) => ['finance', 'journal-entries', id],
  trialBalance: (date: string) => ['finance', 'reports', 'trial-balance', date],
  incomeStatement: (periodId: number) => ['finance', 'reports', 'income-statement', periodId],
  balanceSheet: (date: string) => ['finance', 'reports', 'balance-sheet', date],
  inventoryValuation: (date: string) => ['finance', 'reports', 'inventory-valuation', date],
};

export function useFiscalPeriods(year?: number) {
  return useQuery(KEYS.periods, () => financeApi.getPeriods(year).then(r => r.data));
}

export function useAccountTree() {
  return useQuery(KEYS.accountTree, () => financeApi.getAccountTree().then(r => r.data));
}

export function useJournalEntries(params?: Parameters<typeof financeApi.getJournalEntries>[0]) {
  return useQuery(
    KEYS.journalEntries(params),
    () => financeApi.getJournalEntries(params).then(r => r.data)
  );
}

export function useJournalEntry(id: number) {
  return useQuery(
    KEYS.journalEntry(id),
    () => financeApi.getJournalEntry(id).then(r => r.data),
    { enabled: !!id }
  );
}

export function useTrialBalance(asOfDate: string) {
  return useQuery(
    KEYS.trialBalance(asOfDate),
    () => financeApi.getTrialBalance(asOfDate).then(r => r.data),
    { enabled: !!asOfDate }
  );
}

export function useBalanceSheet(asOfDate: string) {
  return useQuery(
    KEYS.balanceSheet(asOfDate),
    () => financeApi.getBalanceSheet(asOfDate).then(r => r.data),
    { enabled: !!asOfDate }
  );
}

export function useIncomeStatement(periodId: number) {
  return useQuery(
    KEYS.incomeStatement(periodId),
    () => financeApi.getIncomeStatement(periodId).then(r => r.data),
    { enabled: !!periodId }
  );
}

export function useCreateJournalEntry() {
  const qc = useQueryClient();
  return useMutation(
    (data: CreateJournalEntry) => financeApi.createJournalEntry(data).then(r => r.data),
    { onSuccess: () => qc.invalidateQueries(['finance', 'journal-entries']) }
  );
}

export function usePostJournalEntry() {
  const qc = useQueryClient();
  return useMutation(
    (id: number) => financeApi.postJournalEntry(id).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['finance', 'journal-entries']);
        qc.invalidateQueries(['finance', 'reports']);
      },
    }
  );
}

export function useReverseJournalEntry() {
  const qc = useQueryClient();
  return useMutation(
    ({ id, reversalDate }: { id: number; reversalDate: string }) =>
      financeApi.reverseJournalEntry(id, reversalDate).then(r => r.data),
    { onSuccess: () => qc.invalidateQueries(['finance', 'journal-entries']) }
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// 4. Zod Validation Schemas
// ─────────────────────────────────────────────────────────────────────────────

// src/validation/financeSchemas.ts

import { z } from 'zod';

const posDecimalStr = z
  .string()
  .refine(v => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Must be positive');

export const journalEntryLineSchema = z
  .object({
    accountId: z.number().int().positive('Account is required'),
    debit: posDecimalStr.optional(),
    credit: posDecimalStr.optional(),
    description: z.string().max(500).optional(),
    costCenter: z.string().max(100).optional(),
  })
  .refine(
    data => (data.debit != null) !== (data.credit != null),
    { message: 'Each line must have either debit OR credit, not both and not neither' }
  );

export const journalEntrySchema = z
  .object({
    entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    periodId: z.number().int().positive('Fiscal period is required'),
    description: z.string().min(1, 'Description is required').max(500),
    descriptionFa: z.string().max(500).optional(),
    lines: z.array(journalEntryLineSchema).min(2, 'At least 2 lines required'),
  })
  .refine(
    data => {
      const totalDr = data.lines.reduce((s, l) => s + parseFloat(l.debit || '0'), 0);
      const totalCr = data.lines.reduce((s, l) => s + parseFloat(l.credit || '0'), 0);
      return Math.abs(totalDr - totalCr) < 0.0001;
    },
    {
      message: 'Journal entry must balance: total debits must equal total credits (بدهکارها = بستانکارها)',
      path: ['lines'],
    }
  );

export type JournalEntryFormData = z.infer<typeof journalEntrySchema>;


// ─────────────────────────────────────────────────────────────────────────────
// 5. Suggested component structure
// ─────────────────────────────────────────────────────────────────────────────
//
// src/pages/finance/
// ├── FinancePage.tsx                 ← tab container
// ├── ChartOfAccountsTab.tsx          ← MUI TreeView of accounts with balances
// ├── JournalEntriesTab.tsx           ← DataGrid of JEs with filter bar
// ├── JournalEntryForm.tsx            ← dynamic lines, running DR/CR totals, balance indicator
// ├── JournalEntryDetail.tsx          ← read-only view with Post/Reverse buttons
// ├── ReportsTab.tsx                  ← date picker + tabbed reports
// ├── TrialBalanceReport.tsx          ← table with DR/CR/Balance columns
// ├── IncomeStatementReport.tsx       ← two-column P&L
// ├── BalanceSheetReport.tsx          ← three-section (Assets / Liabilities / Equity)
// └── InventoryReconciliation.tsx     ← GL vs physical variance table
//
// Key UX patterns:
// - JournalEntryForm: show running DR/CR totals, disable "Save" until balanced
// - Use red background on unbalanced difference row
// - "Post" button: confirm dialog ("This action cannot be undone")
// - Account selector: searchable combobox sorted by code
// - All monetary values: format as Intl.NumberFormat with 4 decimal places
// - RTL support: wrap Persian-language columns in dir="rtl"
