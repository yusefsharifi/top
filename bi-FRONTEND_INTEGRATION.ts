// ============================================================================
// BI Dashboard Module — Frontend Integration Guide
// TOP WorX ERP System | React + TypeScript + Recharts + MUI v5
// ============================================================================

// ─────────────────────────────────────────────────────────────────────────────
// 1. TypeScript Interfaces
// ─────────────────────────────────────────────────────────────────────────────

// src/types/bi.ts

export type AlertCondition = 'above' | 'below' | 'equal' | 'change_percent_above' | 'change_percent_below';
export type AlertSeverity = 'info' | 'warning' | 'critical';
export type KPIHealth = 'good' | 'warning' | 'critical' | 'neutral';

export interface KPIData {
  name: string;
  value: number;
  unit: string;
  label: string;
  health: KPIHealth;
  changePct: number | null;
  previousValue: number | null;
  metadata?: Record<string, unknown>;
}

export interface RevenuePoint {
  period: string;
  jalaliYear: number;
  jalaliMonth: number;
  revenue: number;
}

export interface ExpenseSlice {
  label: string;
  subtype: string;
  value: number;
}

export interface CashFlowEvent {
  date: string;
  inflow: number;
  outflow: number;
}

export interface CEODashboardData {
  kpis: Record<string, KPIData>;
  revenueTrend: RevenuePoint[];
  expenseBreakdown: ExpenseSlice[];
  cashFlowForecast: CashFlowEvent[];
  generatedAt: string;
}

export interface AlertRule {
  id: number;
  name: string;
  metric: string;
  condition: AlertCondition;
  threshold: number;
  severity: AlertSeverity;
  isActive: boolean;
  lastTriggered: string | null;
  cooldownMinutes: number;
}

export interface AlertEvent {
  id: number;
  ruleId: number;
  triggeredAt: string;
  metricValue: number;
  thresholdValue: number;
  message: string;
  acknowledged: boolean;
}

export interface ReportConfig {
  baseTable: string;
  dimensions: string[];
  measures: string[];
  filters: Record<string, unknown>;
  sortBy?: string[];
  limit?: number;
}

export interface ReportTemplate {
  id: string | number;
  name: string;
  config: ReportConfig;
  isSystem: boolean;
  runCount?: number;
}


// ─────────────────────────────────────────────────────────────────────────────
// 2. API Client
// ─────────────────────────────────────────────────────────────────────────────

// src/services/biApi.ts

import axios from 'axios';
const BASE = '/api/v1/bi';

export const biApi = {
  // Dashboards
  getCEODashboard: (year: number, month: number) =>
    axios.get<CEODashboardData>(`${BASE}/dashboard/ceo`, { params: { year, month } }),
  getCFODashboard: (year: number, month: number) =>
    axios.get(`${BASE}/dashboard/cfo`, { params: { year, month } }),
  getSalesDashboard: (year: number, month: number) =>
    axios.get(`${BASE}/dashboard/sales`, { params: { year, month } }),
  getInventoryDashboard: () =>
    axios.get(`${BASE}/dashboard/inventory`),
  getHRDashboard: (year: number, month: number) =>
    axios.get(`${BASE}/dashboard/hr`, { params: { year, month } }),

  // KPIs
  getAllKPIs: (year: number, month: number) =>
    axios.get<Record<string, KPIData>>(`${BASE}/kpis`, { params: { year, month } }),
  getKPIHistory: (kpiName: string, days?: number) =>
    axios.get(`${BASE}/kpis/${kpiName}/history`, { params: { days } }),

  // Alerts
  getAlerts: (unacknowledgedOnly?: boolean) =>
    axios.get<AlertEvent[]>(`${BASE}/alerts`, { params: { unacknowledged_only: unacknowledgedOnly } }),
  createAlertRule: (data: Partial<AlertRule>) =>
    axios.post<AlertRule>(`${BASE}/alerts/rules`, data),
  updateAlertRule: (id: number, data: Partial<AlertRule>) =>
    axios.put<AlertRule>(`${BASE}/alerts/rules/${id}`, data),
  acknowledgeAlert: (eventId: number) =>
    axios.post(`${BASE}/alerts/${eventId}/acknowledge`),

  // Reports
  buildReport: (config: ReportConfig) =>
    axios.post(`${BASE}/reports/build`, config),
  getTemplates: () =>
    axios.get<ReportTemplate[]>(`${BASE}/reports/templates`),
  saveTemplate: (name: string, config: ReportConfig, isPublic?: boolean) =>
    axios.post(`${BASE}/reports/save`, { name, config, is_public: isPublic }),

  // Export
  exportExcel: (report: string, year: number, month: number) =>
    axios.get(`${BASE}/export/excel`, { params: { report, year, month }, responseType: 'blob' }),

  // ETL
  triggerETL: (full?: boolean) =>
    axios.post(`${BASE}/etl/run`, null, { params: { full } }),
  initDates: () =>
    axios.post(`${BASE}/etl/init-dates`),
};


// ─────────────────────────────────────────────────────────────────────────────
// 3. React Query Hooks
// ─────────────────────────────────────────────────────────────────────────────

// src/hooks/useBI.ts

import { useQuery, useMutation, useQueryClient } from 'react-query';

export function useCEODashboard(year: number, month: number) {
  return useQuery(
    ['bi', 'dashboard', 'ceo', year, month],
    () => biApi.getCEODashboard(year, month).then(r => r.data),
    { staleTime: 60_000, refetchInterval: 60_000 }   // refresh every 60s
  );
}

export function useKPIs(year: number, month: number) {
  return useQuery(
    ['bi', 'kpis', year, month],
    () => biApi.getAllKPIs(year, month).then(r => r.data),
    { staleTime: 30_000, refetchInterval: 30_000 }
  );
}

export function useKPIHistory(kpiName: string, days = 90) {
  return useQuery(
    ['bi', 'kpi-history', kpiName, days],
    () => biApi.getKPIHistory(kpiName, days).then(r => r.data),
    { enabled: !!kpiName }
  );
}

export function useAlerts(unacknowledgedOnly = false) {
  return useQuery(
    ['bi', 'alerts', unacknowledgedOnly],
    () => biApi.getAlerts(unacknowledgedOnly).then(r => r.data),
    { refetchInterval: 30_000 }
  );
}

export function useAcknowledgeAlert() {
  const qc = useQueryClient();
  return useMutation(
    (eventId: number) => biApi.acknowledgeAlert(eventId),
    { onSuccess: () => qc.invalidateQueries(['bi', 'alerts']) }
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// 4. KPI Card Component
// ─────────────────────────────────────────────────────────────────────────────

// src/components/bi/KPICard.tsx

import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const healthColors: Record<KPIHealth, string> = {
  good: '#4caf50', warning: '#ff9800', critical: '#f44336', neutral: '#9e9e9e',
};

export const KPICard: React.FC<{ kpi: KPIData; formatFn?: (v: number) => string }> = ({
  kpi, formatFn = (v) => v.toLocaleString('fa-IR'),
}) => {
  const borderColor = healthColors[kpi.health];
  const isUp = (kpi.changePct ?? 0) >= 0;

  return (
    <Card sx={{ borderTop: `4px solid ${borderColor}`, height: '100%' }}>
      <CardContent>
        <Typography variant="caption" color="text.secondary" gutterBottom>
          {kpi.label}
        </Typography>
        <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', my: 1 }}>
          {formatFn(kpi.value)} {kpi.unit === 'IRR' ? 'ریال' : kpi.unit}
        </Typography>
        {kpi.changePct !== null && (
          <Box display="flex" alignItems="center" gap={0.5}>
            {isUp ? <TrendingUpIcon color="success" fontSize="small" /> : <TrendingDownIcon color="error" fontSize="small" />}
            <Typography variant="body2" color={isUp ? 'success.main' : 'error.main'}>
              {Math.abs(kpi.changePct).toFixed(1)}٪ نسبت به ماه قبل
            </Typography>
          </Box>
        )}
        <Chip
          label={kpi.health === 'good' ? 'مطلوب' : kpi.health === 'warning' ? 'هشدار' : kpi.health === 'critical' ? 'بحرانی' : 'عادی'}
          size="small"
          sx={{ mt: 1, bgcolor: borderColor + '22', color: borderColor }}
        />
      </CardContent>
    </Card>
  );
};


// ─────────────────────────────────────────────────────────────────────────────
// 5. Revenue Chart (Recharts)
// ─────────────────────────────────────────────────────────────────────────────

// src/components/bi/RevenueChart.tsx

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export const RevenueChart: React.FC<{ data: RevenuePoint[] }> = ({ data }) => {
  const formatted = data.map(d => ({
    ...d,
    month: `${d.jalaliMonth}`,   // Jalali month label
    revenueM: d.revenue / 1_000_000,  // Convert to millions
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={formatted} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" label={{ value: 'ماه', position: 'insideBottom', offset: -5 }} />
        <YAxis label={{ value: 'میلیون ریال', angle: -90, position: 'insideLeft' }} />
        <Tooltip
          formatter={(value: number) => [`${value.toLocaleString('fa-IR')} م.ر`, 'درآمد']}
          labelFormatter={(label) => `ماه ${label}`}
        />
        <Legend />
        <Line type="monotone" dataKey="revenueM" stroke="#1976d2" name="درآمد (م.ر)" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
};


// ─────────────────────────────────────────────────────────────────────────────
// 6. Expense Pie Chart
// ─────────────────────────────────────────────────────────────────────────────

import { PieChart, Pie, Cell, Tooltip as PieTooltip, Legend as PieLegend } from 'recharts';

const PIE_COLORS = ['#1976d2', '#dc004e', '#388e3c', '#f57c00', '#7b1fa2', '#0288d1'];

export const ExpensePieChart: React.FC<{ data: ExpenseSlice[] }> = ({ data }) => (
  <PieChart width={400} height={300}>
    <Pie data={data} cx={200} cy={150} innerRadius={60} outerRadius={100}
      paddingAngle={5} dataKey="value" nameKey="label">
      {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
    </Pie>
    <PieTooltip formatter={(v: number) => v.toLocaleString('fa-IR') + ' ریال'} />
    <PieLegend />
  </PieChart>
);


// ─────────────────────────────────────────────────────────────────────────────
// 7. Jalali Period Selector
// ─────────────────────────────────────────────────────────────────────────────

// src/components/bi/JalaliPeriodSelector.tsx

import { useState } from 'react';
import { Select, MenuItem, FormControl, InputLabel, Stack } from '@mui/material';

const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

export const JalaliPeriodSelector: React.FC<{
  value: { year: number; month: number };
  onChange: (v: { year: number; month: number }) => void;
}> = ({ value, onChange }) => (
  <Stack direction="row" spacing={2}>
    <FormControl size="small" sx={{ minWidth: 100 }}>
      <InputLabel>سال</InputLabel>
      <Select value={value.year} label="سال" onChange={e => onChange({ ...value, year: Number(e.target.value) })}>
        {[1400, 1401, 1402, 1403, 1404].map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
      </Select>
    </FormControl>
    <FormControl size="small" sx={{ minWidth: 130 }}>
      <InputLabel>ماه</InputLabel>
      <Select value={value.month} label="ماه" onChange={e => onChange({ ...value, month: Number(e.target.value) })}>
        {JALALI_MONTHS.map((name, i) => <MenuItem key={i + 1} value={i + 1}>{name}</MenuItem>)}
      </Select>
    </FormControl>
  </Stack>
);


// ─────────────────────────────────────────────────────────────────────────────
// 8. Alert Bell (notification indicator)
// ─────────────────────────────────────────────────────────────────────────────

// src/components/bi/AlertBell.tsx

import { Badge, IconButton, Tooltip, Popover, List, ListItem, ListItemText, Chip as MuiChip } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';

const severityColors: Record<AlertSeverity, 'error' | 'warning' | 'info'> = {
  critical: 'error', warning: 'warning', info: 'info',
};

export const AlertBell: React.FC = () => {
  const { data: alerts = [] } = useAlerts(true);  // unacknowledged only
  const acknowledge = useAcknowledgeAlert();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  return (
    <>
      <Tooltip title="هشدارها">
        <IconButton onClick={e => setAnchorEl(e.currentTarget)} color="inherit">
          <Badge badgeContent={alerts.length} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover open={!!anchorEl} anchorEl={anchorEl} onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <List sx={{ width: 360, maxHeight: 400, overflow: 'auto' }}>
          {alerts.length === 0 && (
            <ListItem><ListItemText primary="هشداری وجود ندارد" /></ListItem>
          )}
          {alerts.map(alert => (
            <ListItem key={alert.id} secondaryAction={
              <IconButton edge="end" size="small" onClick={() => acknowledge.mutate(alert.id)}>
                ✓
              </IconButton>
            }>
              <ListItemText
                primary={<span style={{ fontSize: 13 }}>{alert.message.split('\n')[0]}</span>}
                secondary={new Date(alert.triggeredAt).toLocaleString('fa-IR')}
              />
            </ListItem>
          ))}
        </List>
      </Popover>
    </>
  );
};


// ─────────────────────────────────────────────────────────────────────────────
// 9. CEO Dashboard page structure
// ─────────────────────────────────────────────────────────────────────────────

// src/pages/bi/CEODashboard.tsx (structure only)
//
// <Box>
//   <Stack direction="row" justifyContent="space-between" mb={3}>
//     <Typography variant="h5">داشبورد مدیریتی</Typography>
//     <JalaliPeriodSelector value={period} onChange={setPeriod} />
//   </Stack>
//
//   {/* KPI Row */}
//   <Grid container spacing={2} mb={3}>
//     {Object.values(kpis).map(kpi => (
//       <Grid item xs={12} sm={6} md={3} key={kpi.name}>
//         <KPICard kpi={kpi} formatFn={formatIRR} />
//       </Grid>
//     ))}
//   </Grid>
//
//   {/* Charts Row */}
//   <Grid container spacing={2} mb={3}>
//     <Grid item xs={12} md={8}>
//       <Paper p={2}><RevenueChart data={revenueTrend} /></Paper>
//     </Grid>
//     <Grid item xs={12} md={4}>
//       <Paper p={2}><ExpensePieChart data={expenseBreakdown} /></Paper>
//     </Grid>
//   </Grid>
//
//   {/* Cash Flow Table */}
//   <Paper p={2}>
//     <Typography variant="h6">پیش‌بینی جریان نقدی (۹۰ روز)</Typography>
//     <CashFlowTable data={cashFlowForecast} />
//   </Paper>
// </Box>

// ─────────────────────────────────────────────────────────────────────────────
// 10. Number formatter for Iranian locale
// ─────────────────────────────────────────────────────────────────────────────

export function formatIRR(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} میلیارد`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)} میلیون`;
  return value.toLocaleString('fa-IR');
}

export function formatPct(value: number): string {
  return `${value.toFixed(1)}٪`;
}
