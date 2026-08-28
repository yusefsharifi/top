// ============================================================================
// Inventory Module — Frontend Integration Guide
// TOP WorX ERP System | React + TypeScript + MUI v5
// ============================================================================

// ─────────────────────────────────────────────────────────────────────────────
// 1. TypeScript Interfaces (match Pydantic schemas exactly)
// ─────────────────────────────────────────────────────────────────────────────

// src/types/inventory.ts

export type MovementType = 'inbound' | 'outbound' | 'transfer' | 'adjustment' | 'return' | 'scrap';
export type MovementStatus = 'pending' | 'completed' | 'cancelled';
export type AuditStatus = 'draft' | 'in_progress' | 'completed' | 'approved';

export interface InventoryCategory {
  id: number;
  name: string;
  code: string;
  description: string | null;
  parent_id: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: number;
  name: string;
  code: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  tax_number: string | null;
  payment_terms_days: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  barcode: string | null;
  qr_code: string | null; // base64 PNG
  unit_of_measure: string;
  category_id: number | null;
  default_supplier_id: number | null;
  standard_cost: string; // Decimal comes as string from JSON
  selling_price: string | null;
  global_reorder_point: string;
  global_max_stock: string | null;
  lead_time_days: number;
  is_active: boolean;
  allow_negative_stock: boolean;
  created_at: string;
  updated_at: string;
  created_by: number | null;
}

export interface InventoryItemDetail extends InventoryItem {
  category: InventoryCategory | null;
  default_supplier: Supplier | null;
  stock_levels: StockLevel[];
}

export interface InventoryLocation {
  id: number;
  code: string;
  name: string;
  warehouse: string;
  zone: string | null;
  aisle: string | null;
  bin: string | null;
  capacity: string | null;
  is_active: boolean;
  is_pickable: boolean;
  is_receivable: boolean;
  created_at: string;
  updated_at: string;
}

export interface StockLevel {
  id: number;
  item_id: number;
  location_id: number;
  quantity_on_hand: string;
  quantity_reserved: string;
  quantity_available: string; // computed by backend
  reorder_point: string | null;
  max_stock: string | null;
  is_below_reorder: boolean;
  location: InventoryLocation | null;
  updated_at: string;
}

export interface InventoryMovement {
  id: number;
  reference_number: string;
  item_id: number;
  from_location_id: number | null;
  to_location_id: number | null;
  supplier_id: number | null;
  movement_type: MovementType;
  status: MovementStatus;
  quantity: string;
  unit_cost: string | null;
  quantity_before: string;
  quantity_after: string;
  movement_date: string;
  reason: string | null;
  notes: string | null;
  external_reference: string | null;
  created_at: string;
  created_by: number | null;
}

export interface LowStockItem {
  item_id: number;
  sku: string;
  item_name: string;
  location_id: number;
  location_code: string;
  quantity_on_hand: string;
  quantity_available: string;
  reorder_point: string;
  shortage: string;
}

// ─── Request Types ─────────────────────────────────────────────────────────

export interface CreateItemRequest {
  sku?: string; // optional — auto-generated if omitted
  name: string;
  description?: string;
  unit_of_measure: string;
  category_id?: number;
  default_supplier_id?: number;
  standard_cost?: string;
  selling_price?: string;
  global_reorder_point?: string;
  global_max_stock?: string;
  lead_time_days?: number;
  allow_negative_stock?: boolean;
}

export interface InboundMovementRequest {
  item_id: number;
  to_location_id: number;
  quantity: string;
  unit_cost?: string;
  supplier_id?: number;
  reason?: string;
  notes?: string;
  external_reference?: string;
}

export interface OutboundMovementRequest {
  item_id: number;
  from_location_id: number;
  quantity: string;
  reason?: string;
  notes?: string;
  external_reference?: string;
}

export interface StockTransferRequest {
  item_id: number;
  from_location_id: number;
  to_location_id: number;
  quantity: string;
  reason?: string;
}

export interface StockAdjustRequest {
  item_id: number;
  location_id: number;
  new_quantity?: string;
  quantity_delta?: string;
  reason: string;
  notes?: string;
}


// ─────────────────────────────────────────────────────────────────────────────
// 2. API Client
// ─────────────────────────────────────────────────────────────────────────────

// src/services/inventoryApi.ts

import axios from 'axios';

const BASE = '/api/v1/inventory';

export const inventoryApi = {
  // Items
  getItems: (params?: {
    category_id?: number;
    search?: string;
    low_stock?: boolean;
    is_active?: boolean;
    offset?: number;
    limit?: number;
  }) => axios.get<InventoryItem[]>(`${BASE}/items`, { params }),

  getItem: (id: number) => axios.get<InventoryItemDetail>(`${BASE}/items/${id}`),

  createItem: (data: CreateItemRequest) =>
    axios.post<InventoryItem>(`${BASE}/items`, data),

  updateItem: (id: number, data: Partial<CreateItemRequest>) =>
    axios.put<InventoryItem>(`${BASE}/items/${id}`, data),

  deleteItem: (id: number) => axios.delete(`${BASE}/items/${id}`),

  // Stock
  getStock: (params?: { item_id?: number; location_id?: number }) =>
    axios.get<StockLevel[]>(`${BASE}/stock`, { params }),

  adjustStock: (data: StockAdjustRequest) =>
    axios.post<InventoryMovement>(`${BASE}/stock/adjust`, data),

  transferStock: (data: StockTransferRequest) =>
    axios.post<InventoryMovement[]>(`${BASE}/stock/transfer`, data),

  // Movements
  getMovements: (params?: {
    item_id?: number;
    location_id?: number;
    movement_type?: MovementType;
    date_from?: string;
    date_to?: string;
    offset?: number;
    limit?: number;
  }) => axios.get<InventoryMovement[]>(`${BASE}/movements`, { params }),

  receiveGoods: (data: InboundMovementRequest) =>
    axios.post<InventoryMovement>(`${BASE}/movements/inbound`, data),

  issueGoods: (data: OutboundMovementRequest) =>
    axios.post<InventoryMovement>(`${BASE}/movements/outbound`, data),

  // Reports
  getLowStock: (location_id?: number) =>
    axios.get<LowStockItem[]>(`${BASE}/reports/low-stock`, {
      params: location_id ? { location_id } : undefined,
    }),

  getMovementSummary: (date_from: string, date_to: string, item_id?: number) =>
    axios.get(`${BASE}/reports/movement-summary`, {
      params: { date_from, date_to, item_id },
    }),

  // Locations
  getLocations: () => axios.get<InventoryLocation[]>(`${BASE}/locations`),

  // Suppliers
  getSuppliers: () => axios.get<Supplier[]>(`${BASE}/suppliers`),

  // Categories
  getCategories: () => axios.get<InventoryCategory[]>(`${BASE}/categories`),
};


// ─────────────────────────────────────────────────────────────────────────────
// 3. React Query Hooks
// ─────────────────────────────────────────────────────────────────────────────

// src/hooks/useInventory.ts

import { useMutation, useQuery, useQueryClient } from 'react-query';

const KEYS = {
  items: (params?: object) => ['inventory', 'items', params],
  item: (id: number) => ['inventory', 'items', id],
  stock: (params?: object) => ['inventory', 'stock', params],
  movements: (params?: object) => ['inventory', 'movements', params],
  lowStock: ['inventory', 'reports', 'low-stock'],
  locations: ['inventory', 'locations'],
  suppliers: ['inventory', 'suppliers'],
  categories: ['inventory', 'categories'],
};

export function useInventoryItems(params?: Parameters<typeof inventoryApi.getItems>[0]) {
  return useQuery(KEYS.items(params), () => inventoryApi.getItems(params).then(r => r.data));
}

export function useInventoryItem(id: number) {
  return useQuery(KEYS.item(id), () => inventoryApi.getItem(id).then(r => r.data), {
    enabled: !!id,
  });
}

export function useStockLevels(params?: Parameters<typeof inventoryApi.getStock>[0]) {
  return useQuery(KEYS.stock(params), () => inventoryApi.getStock(params).then(r => r.data));
}

export function useLowStockReport() {
  return useQuery(KEYS.lowStock, () => inventoryApi.getLowStock().then(r => r.data));
}

export function useLocations() {
  return useQuery(KEYS.locations, () => inventoryApi.getLocations().then(r => r.data));
}

export function useCreateItem() {
  const qc = useQueryClient();
  return useMutation(
    (data: CreateItemRequest) => inventoryApi.createItem(data).then(r => r.data),
    { onSuccess: () => qc.invalidateQueries(['inventory', 'items']) }
  );
}

export function useReceiveGoods() {
  const qc = useQueryClient();
  return useMutation(
    (data: InboundMovementRequest) => inventoryApi.receiveGoods(data).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['inventory', 'stock']);
        qc.invalidateQueries(['inventory', 'movements']);
      },
    }
  );
}

export function useIssueGoods() {
  const qc = useQueryClient();
  return useMutation(
    (data: OutboundMovementRequest) => inventoryApi.issueGoods(data).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['inventory', 'stock']);
        qc.invalidateQueries(['inventory', 'movements']);
      },
    }
  );
}

export function useTransferStock() {
  const qc = useQueryClient();
  return useMutation(
    (data: StockTransferRequest) => inventoryApi.transferStock(data).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['inventory', 'stock']);
        qc.invalidateQueries(['inventory', 'movements']);
      },
    }
  );
}

export function useAdjustStock() {
  const qc = useQueryClient();
  return useMutation(
    (data: StockAdjustRequest) => inventoryApi.adjustStock(data).then(r => r.data),
    {
      onSuccess: () => {
        qc.invalidateQueries(['inventory', 'stock']);
        qc.invalidateQueries(['inventory', 'movements']);
      },
    }
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// 4. Zod Validation Schemas
// ─────────────────────────────────────────────────────────────────────────────

// src/validation/inventorySchemas.ts
// npm install zod

import { z } from 'zod';

const skuRegex = /^[A-Z0-9\-]{3,50}$/;
const positiveDecimalString = z
  .string()
  .refine(v => !isNaN(parseFloat(v)) && parseFloat(v) > 0, {
    message: 'Must be a positive number',
  });
const nonNegativeDecimalString = z
  .string()
  .refine(v => !isNaN(parseFloat(v)) && parseFloat(v) >= 0, {
    message: 'Must be 0 or greater',
  });

export const createItemSchema = z
  .object({
    sku: z
      .string()
      .optional()
      .transform(v => v?.toUpperCase())
      .refine(v => !v || skuRegex.test(v), {
        message: 'SKU: 3-50 uppercase letters, digits, or hyphens (e.g. WIDGET-001)',
      }),
    name: z.string().min(1, 'Name is required').max(200),
    description: z.string().max(2000).optional(),
    unit_of_measure: z.string().min(1).max(20),
    category_id: z.number().int().positive().optional(),
    default_supplier_id: z.number().int().positive().optional(),
    standard_cost: nonNegativeDecimalString.default('0.0000'),
    selling_price: nonNegativeDecimalString.optional(),
    global_reorder_point: nonNegativeDecimalString.default('0.0000'),
    global_max_stock: nonNegativeDecimalString.optional(),
    lead_time_days: z.number().int().min(0).default(0),
    allow_negative_stock: z.boolean().default(false),
  })
  .refine(
    data =>
      !data.global_max_stock ||
      parseFloat(data.global_max_stock) > parseFloat(data.global_reorder_point),
    {
      message: 'Max stock must be greater than reorder point',
      path: ['global_max_stock'],
    }
  );

export const inboundMovementSchema = z.object({
  item_id: z.number().int().positive(),
  to_location_id: z.number().int().positive(),
  quantity: positiveDecimalString,
  unit_cost: nonNegativeDecimalString.optional(),
  supplier_id: z.number().int().positive().optional(),
  reason: z.string().max(500).optional(),
  external_reference: z.string().max(100).optional(),
});

export const outboundMovementSchema = z.object({
  item_id: z.number().int().positive(),
  from_location_id: z.number().int().positive(),
  quantity: positiveDecimalString,
  reason: z.string().max(500).optional(),
  external_reference: z.string().max(100).optional(),
});

export const stockTransferSchema = z
  .object({
    item_id: z.number().int().positive(),
    from_location_id: z.number().int().positive(),
    to_location_id: z.number().int().positive(),
    quantity: positiveDecimalString,
    reason: z.string().max(500).optional(),
  })
  .refine(data => data.from_location_id !== data.to_location_id, {
    message: 'Source and destination locations must be different',
    path: ['to_location_id'],
  });

export const stockAdjustSchema = z
  .object({
    item_id: z.number().int().positive(),
    location_id: z.number().int().positive(),
    new_quantity: nonNegativeDecimalString.optional(),
    quantity_delta: z
      .string()
      .refine(v => !isNaN(parseFloat(v)), { message: 'Must be a number' })
      .optional(),
    reason: z.string().min(3, 'Reason is required (min 3 chars)').max(500),
    notes: z.string().max(1000).optional(),
  })
  .refine(data => !!data.new_quantity !== !!data.quantity_delta, {
    message: 'Provide either new_quantity OR quantity_delta, not both (and not neither)',
  });

// Type exports for use with react-hook-form
export type CreateItemFormData = z.infer<typeof createItemSchema>;
export type InboundMovementFormData = z.infer<typeof inboundMovementSchema>;
export type OutboundMovementFormData = z.infer<typeof outboundMovementSchema>;
export type StockTransferFormData = z.infer<typeof stockTransferSchema>;
export type StockAdjustFormData = z.infer<typeof stockAdjustSchema>;


// ─────────────────────────────────────────────────────────────────────────────
// 5. Suggested component/page structure
// ─────────────────────────────────────────────────────────────────────────────
//
// src/pages/inventory/
// ├── InventoryPage.tsx         ← tab container (Items | Stock | Movements | Reports)
// ├── ItemsTab.tsx              ← DataGrid + search + filters + create button
// ├── ItemDetailDrawer.tsx      ← right-side drawer with stock levels per location
// ├── ReceiveGoodsDialog.tsx    ← form using inboundMovementSchema + useReceiveGoods()
// ├── IssueGoodsDialog.tsx      ← form using outboundMovementSchema + useIssueGoods()
// ├── TransferDialog.tsx        ← form using stockTransferSchema + useTransferStock()
// ├── AdjustStockDialog.tsx     ← form using stockAdjustSchema + useAdjustStock()
// ├── MovementsTab.tsx          ← filterable movement history table
// └── LowStockAlert.tsx        ← alert banner / badge for items below reorder point
