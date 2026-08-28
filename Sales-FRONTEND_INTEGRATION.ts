// ============================================================================
// Sales Module — Frontend Integration Guide
// TOP WorX ERP System | React + TypeScript + MUI v5
// ============================================================================

// ─────────────────────────────────────────────────────────────────────────────
// 1. TypeScript Interfaces
// ─────────────────────────────────────────────────────────────────────────────

// src/types/sales.ts

export type CustomerCategory = 'A' | 'B' | 'C';
export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired' | 'converted';
export type InvoiceStatus = 'draft' | 'issued' | 'partial_paid' | 'paid' | 'overdue' | 'cancelled';
export type PaymentMethod = 'cash' | 'check' | 'bank_transfer' | 'card' | 'credit_note';
export type PaymentStatus = 'pending' | 'cleared' | 'bounced';

export interface Customer {
  id: number;
  code: string;
  name: string;
  nameFa: string | null;
  taxId: string | null;
  economicCode: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  creditLimit: string;    // Decimal as string
  paymentTerms: number;   // days
  defaultDiscountPercent: string;
  totalInvoiced: string;
  totalPaid: string;
  balanceDue: string;
  isActive: boolean;
  isVip: boolean;
  category: CustomerCategory;
}

export interface QuoteLine {
  id: number;
  itemId: number;
  description: string;
  quantity: string;
  unitPrice: string;
  discountPercent: string;
  taxPercent: string;
  lineTotal: string;
}

export interface SalesQuote {
  id: number;
  quoteNumber: string;
  customerId: number;
  quoteDate: string;
  expiryDate: string;
  status: QuoteStatus;
  subtotal: string;
  discountAmount: string;
  taxAmount: string;
  total: string;
  notes: string | null;
  convertedToInvoiceId: number | null;
  lines: QuoteLine[];
}

export interface InvoiceLine {
  id: number;
  itemId: number;
  description: string;
  unitOfMeasure: string | null;
  quantity: string;
  unitPrice: string;
  discountAmount: string;
  taxAmount: string;
  lineTotal: string;
  unitCost: string;
  totalCost: string;
  grossMargin?: string;   // computed: lineTotal - totalCost - taxAmount
}

export interface SalesInvoice {
  id: number;
  invoiceNumber: string;
  customerId: number;
  quoteId: number | null;
  draftDate: string;
  issueDate: string | null;
  dueDate: string | null;
  subtotal: string;
  discountAmount: string;
  taxAmount: string;
  totalAmount: string;
  amountPaid: string;
  amountDue: string;
  status: InvoiceStatus;
  revenueJournalEntryId: number | null;
  cogsJournalEntryId: number | null;
  taxInvoiceNumber: string | null;
  qrData: string | null;
  lines: InvoiceLine[];
}

export interface InvoiceListItem {
  id: number;
  invoiceNumber: string;
  customerId: number;
  customerName: string | null;
  issueDate: string | null;
  dueDate: string | null;
  totalAmount: string;
  amountDue: string;
  status: InvoiceStatus;
  ageDays: number | null;
}

export interface SalesPayment {
  id: number;
  paymentNumber: string;
  customerId: number;
  invoiceId: number | null;
  paymentDate: string;
  amount: string;
  method: PaymentMethod;
  referenceNumber: string | null;
  journalEntryId: number | null;
  status: PaymentStatus;
}

// ── Request types ─────────────────────────────────────────────────────────────

export interface CreateQuoteLine {
  itemId: number;
  description: string;
  quantity: string;
  unitPrice: string;
  discountPercent?: string;
  taxPercent?: string;  // default "9" (9% VAT)
}

export interface CreateQuote {
  customerId: number;
  quoteDate: string;
  expiryDate: string;
  notes?: string;
  terms?: string;
  lines: CreateQuoteLine[];
}

export interface CreateInvoiceLine {
  itemId: number;
  description: string;
  unitOfMeasure?: string;
  quantity: string;
  unitPrice: string;
  discountAmount?: string;
  taxPercent?: string;
}

export interface CreateInvoice {
  customerId: number;
  draftDate: string;
  dueDate?: string;
  quoteId?: number;
  notes?: string;
  lines: CreateInvoiceLine[];
}

export interface CreatePayment {
  customerId: number;
  invoiceId?: number;
  paymentDate: string;
  amount: string;
  method: PaymentMethod;
  bankAccountId?: number;
  referenceNumber?: string;
  notes?: string;
}

// ── Reports ───────────────────────────────────────────────────────────────────

export interface RevenueByPeriodRow {
  period: string;
  invoiceCount: number;
  subtotal: string;
  discount: string;
  tax: string;
  total: string;
  totalPaid: string;
  outstanding: string;
}

export interface TopCustomerRow {
  customerId: number;
  customerCode: string;
  customerName: string;
  invoiceCount: number;
  totalRevenue: string;
  totalPaid: string;
  balanceDue: string;
}

export interface ProductMarginRow {
  itemId: number;
  sku: string;
  itemName: string;
  quantitySold: string;
  revenue: string;
  cogs: string;
  grossProfit: string;
  marginPercent: string;
}


// ─────────────────────────────────────────────────────────────────────────────
// 2. API Client
// ─────────────────────────────────────────────────────────────────────────────

// src/services/salesApi.ts

import axios from 'axios';

const BASE = '/api/v1/sales';

export const salesApi = {
  // Customers
  getCustomers: (params?: { search?: string; category?: string; is_active?: boolean }) =>
    axios.get<Customer[]>(`${BASE}/customers`, { params }),
  getCustomer: (id: number) =>
    axios.get<Customer>(`${BASE}/customers/${id}`),
  createCustomer: (data: Partial<Customer>) =>
    axios.post<Customer>(`${BASE}/customers`, data),
  updateCustomer: (id: number, data: Partial<Customer>) =>
    axios.put<Customer>(`${BASE}/customers/${id}`, data),
  getCustomerStatement: (id: number, asOfDate?: string) =>
    axios.get(`${BASE}/customers/${id}/statement`, { params: { as_of_date: asOfDate } }),

  // Quotes
  getQuotes: (params?: { customer_id?: number; status?: QuoteStatus }) =>
    axios.get<SalesQuote[]>(`${BASE}/quotes`, { params }),
  getQuote: (id: number) =>
    axios.get<SalesQuote>(`${BASE}/quotes/${id}`),
  createQuote: (data: CreateQuote) =>
    axios.post<SalesQuote>(`${BASE}/quotes`, data),
  sendQuote: (id: number) =>
    axios.post<SalesQuote>(`${BASE}/quotes/${id}/send`),
  convertQuote: (id: number) =>
    axios.post<SalesInvoice>(`${BASE}/quotes/${id}/convert`),

  // Invoices
  getInvoices: (params?: { customer_id?: number; status?: InvoiceStatus; overdue_only?: boolean }) =>
    axios.get<InvoiceListItem[]>(`${BASE}/invoices`, { params }),
  getInvoice: (id: number) =>
    axios.get<SalesInvoice>(`${BASE}/invoices/${id}`),
  createInvoice: (data: CreateInvoice) =>
    axios.post<SalesInvoice>(`${BASE}/invoices`, data),
  issueInvoice: (id: number) =>
    axios.post<SalesInvoice>(`${BASE}/invoices/${id}/issue`),
  cancelInvoice: (id: number) =>
    axios.post<SalesInvoice>(`${BASE}/invoices/${id}/cancel`),
  downloadPdf: (id: number) =>
    axios.get(`${BASE}/invoices/${id}/pdf`, { responseType: 'blob' }),
  getTaxExport: (id: number) =>
    axios.get(`${BASE}/invoices/${id}/tax-export`),

  // Payments
  getPayments: (params?: { customer_id?: number; status?: PaymentStatus }) =>
    axios.get<SalesPayment[]>(`${BASE}/payments`, { params }),
  receivePayment: (data: CreatePayment) =>
    axios.post<SalesPayment>(`${BASE}/payments`, data),
  allocatePayment: (paymentId: number, invoiceId: number, amount: string) =>
    axios.post<SalesPayment>(`${BASE}/payments/${paymentId}/allocate`, { invoice_id: invoiceId, amount }),

  // Reports
  getRevenueByPeriod: (year?: number) =>
    axios.get<RevenueByPeriodRow[]>(`${BASE}/reports/revenue-by-period`, { params: { year } }),
  getTopCustomers: (limit?: number) =>
    axios.get<TopCustomerRow[]>(`${BASE}/reports/top-customers`, { params: { limit } }),
  getProductMargin: (params?: { date_from?: string; date_to?: string }) =>
    axios.get<ProductMarginRow[]>(`${BASE}/reports/product-margin`, { params }),
  getArAging: (asOfDate?: string) =>
    axios.get(`${BASE}/reports/ar-aging`, { params: { as_of_date: asOfDate } }),
};


// ─────────────────────────────────────────────────────────────────────────────
// 3. React Query Hooks
// ─────────────────────────────────────────────────────────────────────────────

// src/hooks/useSales.ts

import { useMutation, useQuery, useQueryClient } from 'react-query';

const KEYS = {
  customers: (p?: object) => ['sales', 'customers', p],
  customer: (id: number) => ['sales', 'customers', id],
  quotes: (p?: object) => ['sales', 'quotes', p],
  invoices: (p?: object) => ['sales', 'invoices', p],
  invoice: (id: number) => ['sales', 'invoices', id],
  payments: (p?: object) => ['sales', 'payments', p],
};

export function useCustomers(params?: Parameters<typeof salesApi.getCustomers>[0]) {
  return useQuery(KEYS.customers(params), () => salesApi.getCustomers(params).then(r => r.data));
}

export function useInvoices(params?: Parameters<typeof salesApi.getInvoices>[0]) {
  return useQuery(KEYS.invoices(params), () => salesApi.getInvoices(params).then(r => r.data));
}

export function useInvoice(id: number) {
  return useQuery(KEYS.invoice(id), () => salesApi.getInvoice(id).then(r => r.data), { enabled: !!id });
}

export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation(
    (data: CreateInvoice) => salesApi.createInvoice(data).then(r => r.data),
    { onSuccess: () => qc.invalidateQueries(['sales', 'invoices']) }
  );
}

export function useIssueInvoice() {
  const qc = useQueryClient();
  return useMutation(
    (id: number) => salesApi.issueInvoice(id).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['sales', 'invoices']);
        qc.invalidateQueries(['sales', 'customers']);
        qc.invalidateQueries(['finance', 'reports']);
      },
    }
  );
}

export function useReceivePayment() {
  const qc = useQueryClient();
  return useMutation(
    (data: CreatePayment) => salesApi.receivePayment(data).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['sales', 'payments']);
        qc.invalidateQueries(['sales', 'invoices']);
        qc.invalidateQueries(['sales', 'customers']);
        qc.invalidateQueries(['finance', 'reports']);
      },
    }
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// 4. Zod Validation
// ─────────────────────────────────────────────────────────────────────────────

// src/validation/salesSchemas.ts

import { z } from 'zod';

const posDecimal = z.string().refine(v => parseFloat(v) > 0, 'Must be positive');
const nonNegDecimal = z.string().refine(v => parseFloat(v) >= 0, 'Must be non-negative');
const pctDecimal = z.string().refine(v => {
  const n = parseFloat(v);
  return n >= 0 && n <= 100;
}, 'Must be 0–100');

export const invoiceLineSchema = z.object({
  itemId: z.number().int().positive(),
  description: z.string().min(1).max(500),
  quantity: posDecimal,
  unitPrice: nonNegDecimal,
  discountAmount: nonNegDecimal.default('0'),
  taxPercent: pctDecimal.default('9'),
});

export const createInvoiceSchema = z.object({
  customerId: z.number().int().positive('Customer is required'),
  draftDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().max(2000).optional(),
  lines: z.array(invoiceLineSchema).min(1, 'At least one line required'),
});

export const receivePaymentSchema = z.object({
  customerId: z.number().int().positive(),
  invoiceId: z.number().int().positive().optional(),
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  amount: posDecimal,
  method: z.enum(['cash', 'check', 'bank_transfer', 'card', 'credit_note']),
  referenceNumber: z.string().max(100).optional(),
});


// ─────────────────────────────────────────────────────────────────────────────
// 5. Utility helpers
// ─────────────────────────────────────────────────────────────────────────────

// src/utils/invoiceHelpers.ts

export const statusColors: Record<InvoiceStatus, 'default' | 'warning' | 'error' | 'success' | 'info'> = {
  draft: 'default',
  issued: 'info',
  partial_paid: 'warning',
  paid: 'success',
  overdue: 'error',
  cancelled: 'default',
};

export function computeLineTotal(
  quantity: string, unitPrice: string,
  discountAmount: string, taxPercent: string
): { net: number; tax: number; total: number } {
  const qty = parseFloat(quantity) || 0;
  const price = parseFloat(unitPrice) || 0;
  const disc = parseFloat(discountAmount) || 0;
  const taxPct = parseFloat(taxPercent) || 9;
  const base = qty * price;
  const net = base - disc;
  const tax = net * taxPct / 100;
  return { net, tax, total: net + tax };
}

export function formatDecimal(value: string | number, digits = 0): string {
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('fa-IR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}


// ─────────────────────────────────────────────────────────────────────────────
// 6. Component structure
// ─────────────────────────────────────────────────────────────────────────────
//
// src/pages/sales/
// ├── SalesPage.tsx                ← tab container
// ├── CustomersTab.tsx             ← DataGrid with AR balance column
// ├── CustomerForm.tsx             ← create/edit customer
// ├── CustomerStatement.tsx        ← statement with running balance
// ├── QuotesTab.tsx                ← DataGrid with status chips
// ├── QuoteForm.tsx                ← dynamic lines, running totals
// ├── InvoicesTab.tsx              ← DataGrid with aging colours
// ├── InvoiceForm.tsx              ← create/edit invoice
// ├── InvoiceDetail.tsx            ← full view with Issue/Cancel/PDF buttons
// ├── PaymentsTab.tsx              ← payment history
// └── SalesReports.tsx             ← tabbed reports
//
// Key UX patterns:
// • InvoiceForm: running DR/CR totals per line, live subtotal/tax/total footer
// • Issue button: confirm dialog — "Issuing will create accounting entries and
//   deduct stock. This cannot be undone."
// • Status chip colours: statusColors map above
// • PDF download: use blob response type + URL.createObjectURL
// • Overdue invoices: red background row in DataGrid
// • QR code: render qrData JSON via qrcode.react library
