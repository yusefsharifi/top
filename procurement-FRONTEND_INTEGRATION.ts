// ============================================================================
// Procurement Module — Frontend Integration Guide
// TOP WorX ERP System | React + TypeScript + MUI v5
// ============================================================================

// src/types/procurement.ts

export type VendorCategory = 'supplier' | 'contractor' | 'service' | 'logistics' | 'other';
export type PRPriority = 'low' | 'medium' | 'high' | 'critical';
export type PRStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'converted';
export type POStatus = 'draft' | 'sent' | 'acknowledged' | 'partial_received' | 'received' | 'invoiced' | 'paid' | 'cancelled';
export type VendorInvoiceStatus = 'pending_verification' | 'approved' | 'disputed' | 'paid';
export type MatchResult = 'match' | 'quantity_mismatch' | 'price_mismatch' | 'both_mismatch';
export type VendorPaymentMethod = 'bank_transfer' | 'check' | 'cash' | 'credit_note';

export interface Vendor {
  id: number;
  code: string;
  name: string;
  nameFa: string | null;
  taxId: string | null;
  economicCode: string | null;
  phone: string | null;
  email: string | null;
  contactPerson: string | null;
  creditLimit: string;
  paymentTerms: number;
  totalPurchased: string;
  totalPaid: string;
  balanceDue: string;
  rating: number;
  onTimeDeliveryRate: number;
  qualityScore: number;
  isActive: boolean;
  isApproved: boolean;
  category: VendorCategory;
}

export interface PRLine {
  id: number;
  itemId: number | null;
  description: string;
  quantity: string;
  estimatedUnitPrice: string;
  uom: string | null;
  status: string;
}

export interface PurchaseRequest {
  id: number;
  requestNumber: string;
  requesterId: number;
  department: string;
  priority: PRPriority;
  requiredDate: string | null;
  justification: string | null;
  status: PRStatus;
  totalEstimated: string;
  approverId: number | null;
  approvedAt: string | null;
  approvalNotes: string | null;
  rejectionReason: string | null;
  lines: PRLine[];
  createdAt: string;
}

export interface POLine {
  id: number;
  itemId: number;
  description: string;
  quantity: string;
  unitPrice: string;
  discountPercent: string;
  taxPercent: string;
  lineTotal: string;
  quantityReceived: string;
  quantityInvoiced: string;
  status: string;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  vendorId: number;
  requestId: number | null;
  orderDate: string;
  expectedDelivery: string | null;
  actualDelivery: string | null;
  subtotal: string;
  discountAmount: string;
  taxAmount: string;
  shippingCost: string;
  totalAmount: string;
  status: POStatus;
  lines: POLine[];
  createdAt: string;
}

export interface ReceiptLine {
  poLineId: number;
  itemId: number;
  quantityReceived: string;
  unitPrice: string;
  condition: string;
  rejectionReason?: string;
}

export interface GoodsReceipt {
  id: number;
  receiptNumber: string;
  poId: number;
  receiptDate: string;
  receivedById: number;
  journalEntryId: number | null;
  lines: ReceiptLine[];
}

export interface VendorInvoice {
  id: number;
  invoiceNumber: string;
  poId: number | null;
  vendorId: number;
  invoiceDate: string;
  dueDate: string;
  amount: string;
  taxAmount: string;
  totalAmount: string;
  amountPaid: string;
  amountDue: string;
  status: VendorInvoiceStatus;
  matchResult: MatchResult | null;
  matchNotes: string | null;
  verifiedById: number | null;
  journalEntryId: number | null;
}

export interface ThreeWayMatchResult {
  poId: number;
  receiptId: number;
  invoiceId: number;
  result: MatchResult;
  poTotal: string;
  receiptTotal: string;
  invoiceTotal: string;
  qtyVariance: string;
  priceVariancePct: string;
  notes: string;
  autoApproved: boolean;
}

export interface VendorPayment {
  id: number;
  paymentNumber: string;
  vendorId: number;
  vendorInvoiceId: number | null;
  paymentDate: string;
  amount: string;
  method: VendorPaymentMethod;
  referenceNumber: string | null;
  journalEntryId: number | null;
  status: string;
}

// ── Request types ──────────────────────────────────────────────────────────

export interface CreatePRLine {
  itemId?: number;
  description: string;
  quantity: string;
  estimatedUnitPrice?: string;
  uom?: string;
  specifications?: string;
}

export interface CreatePR {
  department: string;
  priority?: PRPriority;
  requiredDate?: string;
  justification?: string;
  lines: CreatePRLine[];
}

export interface CreatePOLine {
  itemId: number;
  description: string;
  quantity: string;
  unitPrice: string;
  discountPercent?: string;
  taxPercent?: string;
}

export interface CreatePO {
  vendorId: number;
  requestId?: number;
  orderDate: string;
  expectedDelivery?: string;
  deliveryLocationId?: number;
  lines: CreatePOLine[];
}

export interface CreateReceipt {
  poId: number;
  receiptDate: string;
  deliveryNoteNumber?: string;
  notes?: string;
  lines: ReceiptLine[];
}


// ─────────────────────────────────────────────────────────────────────────────
// API Client
// ─────────────────────────────────────────────────────────────────────────────

// src/services/procurementApi.ts

import axios from 'axios';
const BASE = '/api/v1/procurement';

export const procurementApi = {
  // Vendors
  getVendors: (p?: { is_active?: boolean; is_approved?: boolean; search?: string }) =>
    axios.get<Vendor[]>(`${BASE}/vendors`, { params: p }),
  getVendor: (id: number) => axios.get<Vendor>(`${BASE}/vendors/${id}`),
  createVendor: (d: Partial<Vendor>) => axios.post<Vendor>(`${BASE}/vendors`, d),
  updateVendor: (id: number, d: Partial<Vendor>) => axios.put<Vendor>(`${BASE}/vendors/${id}`, d),
  getVendorStatement: (id: number, asOfDate?: string) =>
    axios.get(`${BASE}/vendors/${id}/statement`, { params: { as_of_date: asOfDate } }),

  // Purchase Requests
  getPRs: (p?: { status?: PRStatus; department?: string }) =>
    axios.get<PurchaseRequest[]>(`${BASE}/requests`, { params: p }),
  createPR: (d: CreatePR) => axios.post<PurchaseRequest>(`${BASE}/requests`, d),
  submitPR: (id: number) => axios.post<PurchaseRequest>(`${BASE}/requests/${id}/submit`),
  approvePR: (id: number, notes?: string) =>
    axios.post<PurchaseRequest>(`${BASE}/requests/${id}/approve`, { notes }),
  rejectPR: (id: number, reason: string) =>
    axios.post<PurchaseRequest>(`${BASE}/requests/${id}/reject`, { reason }),
  convertPR: (id: number, vendorId: number, expectedDelivery?: string) =>
    axios.post<PurchaseOrder>(`${BASE}/requests/${id}/convert`,
      null, { params: { vendor_id: vendorId, expected_delivery: expectedDelivery } }),

  // Purchase Orders
  getPOs: (p?: { vendor_id?: number; status?: POStatus }) =>
    axios.get<PurchaseOrder[]>(`${BASE}/orders`, { params: p }),
  getPO: (id: number) => axios.get<PurchaseOrder>(`${BASE}/orders/${id}`),
  createPO: (d: CreatePO) => axios.post<PurchaseOrder>(`${BASE}/orders`, d),
  sendPO: (id: number) => axios.post<PurchaseOrder>(`${BASE}/orders/${id}/send`),
  receiveGoods: (d: CreateReceipt) =>
    axios.post<GoodsReceipt>(`${BASE}/orders/${d.poId}/receive`, d),

  // Vendor Invoices
  getVendorInvoices: (p?: { vendor_id?: number; pending_only?: boolean }) =>
    axios.get<VendorInvoice[]>(`${BASE}/invoices`, { params: p }),
  recordVendorInvoice: (d: Partial<VendorInvoice>) =>
    axios.post<VendorInvoice>(`${BASE}/invoices`, d),
  verifyInvoice: (id: number) =>
    axios.post<ThreeWayMatchResult>(`${BASE}/invoices/${id}/verify`),

  // Payments
  getPayments: (p?: { vendor_id?: number }) =>
    axios.get<VendorPayment[]>(`${BASE}/payments`, { params: p }),
  payVendor: (d: Partial<VendorPayment>) =>
    axios.post<VendorPayment>(`${BASE}/payments`, d),

  // Reports
  getSpendByVendor: () => axios.get(`${BASE}/reports/spend-by-vendor`),
  getPendingApprovals: () => axios.get(`${BASE}/reports/pending-approvals`),
  getDeliveryPerformance: () => axios.get(`${BASE}/reports/delivery-performance`),
  getApAging: (asOfDate?: string) =>
    axios.get(`${BASE}/reports/ap-aging`, { params: { as_of_date: asOfDate } }),
};


// ─────────────────────────────────────────────────────────────────────────────
// React Query Hooks
// ─────────────────────────────────────────────────────────────────────────────

import { useMutation, useQuery, useQueryClient } from 'react-query';

export function useVendors(params?: Parameters<typeof procurementApi.getVendors>[0]) {
  return useQuery(['procurement', 'vendors', params],
    () => procurementApi.getVendors(params).then(r => r.data));
}

export function usePurchaseRequests(params?: Parameters<typeof procurementApi.getPRs>[0]) {
  return useQuery(['procurement', 'requests', params],
    () => procurementApi.getPRs(params).then(r => r.data));
}

export function usePurchaseOrders(params?: Parameters<typeof procurementApi.getPOs>[0]) {
  return useQuery(['procurement', 'orders', params],
    () => procurementApi.getPOs(params).then(r => r.data));
}

export function useApprovePR() {
  const qc = useQueryClient();
  return useMutation(
    ({ id, notes }: { id: number; notes?: string }) =>
      procurementApi.approvePR(id, notes).then(r => r.data),
    { onSuccess: () => qc.invalidateQueries(['procurement', 'requests']) }
  );
}

export function useReceiveGoods() {
  const qc = useQueryClient();
  return useMutation(
    (d: CreateReceipt) => procurementApi.receiveGoods(d).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['procurement', 'orders']);
        qc.invalidateQueries(['finance', 'reports']);
        qc.invalidateQueries(['inventory', 'stock']);
      }
    }
  );
}

export function useVerifyInvoice() {
  const qc = useQueryClient();
  return useMutation(
    (id: number) => procurementApi.verifyInvoice(id).then(r => r.data),
    { onSuccess: () => qc.invalidateQueries(['procurement', 'invoices']) }
  );
}

export function usePayVendor() {
  const qc = useQueryClient();
  return useMutation(
    (d: Partial<VendorPayment>) => procurementApi.payVendor(d).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['procurement', 'payments']);
        qc.invalidateQueries(['procurement', 'invoices']);
        qc.invalidateQueries(['finance', 'reports']);
      }
    }
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// 3-Way Match Result display helper
// ─────────────────────────────────────────────────────────────────────────────

export const matchColors: Record<MatchResult, 'success' | 'warning' | 'error'> = {
  match: 'success',
  quantity_mismatch: 'error',
  price_mismatch: 'warning',
  both_mismatch: 'error',
};

export const matchLabels: Record<MatchResult, string> = {
  match: '✓ 3-Way Match Passed',
  quantity_mismatch: '✗ Quantity Mismatch',
  price_mismatch: '⚠ Price Mismatch',
  both_mismatch: '✗ Quantity & Price Mismatch',
};

export const priorityColors: Record<PRPriority, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
};


// ─────────────────────────────────────────────────────────────────────────────
// Component structure
// ─────────────────────────────────────────────────────────────────────────────
//
// src/pages/procurement/
// ├── ProcurementPage.tsx           ← tab container
// ├── VendorsTab.tsx                ← DataGrid with AP balance + rating
// ├── VendorForm.tsx                ← create/edit vendor
// ├── PurchaseRequestsTab.tsx       ← DataGrid with priority chips, approval status
// ├── PRForm.tsx                    ← dynamic lines, estimated total
// ├── ApprovalQueue.tsx             ← manager view: pending approvals list
// ├── PurchaseOrdersTab.tsx         ← DataGrid with receipt progress bar
// ├── POForm.tsx                    ← vendor selector + lines
// ├── PODetail.tsx                  ← detail with Send/Receive buttons
// ├── ReceiptForm.tsx               ← per-line qty input, condition selector
// ├── VendorInvoicesTab.tsx         ← 3-way match status indicator
// ├── InvoiceVerification.tsx       ← match result dialog with variance table
// ├── PaymentsTab.tsx               ← payment history per vendor
// └── ProcurementReports.tsx        ← spend, delivery, AP aging
//
// Key UX patterns:
// • PO receipt form: show ordered qty vs received qty per line, input remaining
// • 3-way match result: green/amber/red banner with variance breakdown
// • Approval queue: shows days_pending, escalates color after 3 days
// • Vendor rating: 5-star display component
// • AP aging: same component as AR aging, parameterised by contact_type
