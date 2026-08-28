// ============================================================================
// HR & Payroll Module — Frontend Integration Guide
// TOP WorX ERP System
// ============================================================================

// src/types/hr.ts

export type Gender = 'male' | 'female';
export type MaritalStatus = 'single' | 'married' | 'divorced' | 'widowed';
export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'intern';
export type EmployeeStatus = 'active' | 'on_leave' | 'suspended' | 'terminated';
export type LeaveType = 'annual' | 'sick' | 'unpaid' | 'marriage' | 'bereavement' | 'maternity' | 'paternity' | 'hajj' | 'other';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type PayrollPeriodStatus = 'draft' | 'processing' | 'approved' | 'paid' | 'closed';
export type PayrollEntryStatus = 'draft' | 'approved' | 'paid';

export interface Department {
  id: number;
  code: string;
  name: string;
  nameFa: string | null;
  parentId: number | null;
  managerId: number | null;
  costCenterCode: string | null;
  isActive: boolean;
  children: Department[];
}

export interface Employee {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  firstNameFa: string | null;
  lastNameFa: string | null;
  nationalId: string;
  birthDate: string | null;
  gender: Gender;
  maritalStatus: MaritalStatus;
  departmentId: number | null;
  jobTitle: string | null;
  employmentType: EmploymentType;
  joinDate: string;
  leaveDate: string | null;
  status: EmployeeStatus;
  baseSalary: string;
  salaryBankAccount: string | null;
  bankName: string | null;
  insuranceExempt: boolean;
  taxExempt: boolean;
  childrenCount: number;
  defaultCostCenter: string | null;
  annualLeaveBalance: number;
  sickLeaveBalance: number;
}

export interface AttendanceRecord {
  id: number;
  employeeId: number;
  recordDate: string;
  checkIn: string | null;    // "HH:MM:SS"
  checkOut: string | null;
  workHours: string;
  overtimeHours: string;
  nightHours: string;
  status: string;
  approvedById: number | null;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  daysRequested: number;
  status: LeaveStatus;
  approverId: number | null;
  approvedAt: string | null;
  balanceAfter: number | null;
  createdAt: string;
}

export interface PayrollEntry {
  id: number;
  periodId: number;
  employeeId: number;
  baseSalary: string;
  overtimePay: string;
  housingAllowance: string;
  foodAllowance: string;
  childcareAllowance: string;
  bonus: string;
  otherEarnings: string;
  totalEarnings: string;
  workingDays: number;
  overtimeHours: string;
  absentDays: number;
  insuranceEmployee: string;
  insuranceEmployer: string;
  tax: string;
  advanceDeduction: string;
  loanDeduction: string;
  totalDeductions: string;
  netSalary: string;
  costCenter: string | null;
  status: PayrollEntryStatus;
  paymentReference: string | null;
  paidAt: string | null;
}

export interface PayrollPeriod {
  id: number;
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  status: PayrollPeriodStatus;
  totalEmployees: number;
  totalGross: string;
  totalNet: string;
  totalTax: string;
  totalInsuranceEmployee: string;
  totalInsuranceEmployer: string;
  journalEntryId: number | null;
  paymentBatchId: string | null;
  approvedAt: string | null;
  paidAt: string | null;
}


// ─────────────────────────────────────────────────────────────────────────────
// API Client
// ─────────────────────────────────────────────────────────────────────────────

import axios from 'axios';
const BASE = '/api/v1/hr';

export const hrApi = {
  // Employees
  getEmployees: (p?: { department_id?: number; status?: EmployeeStatus; search?: string }) =>
    axios.get<Employee[]>(`${BASE}/employees`, { params: p }),
  getEmployee: (id: number) => axios.get<Employee>(`${BASE}/employees/${id}`),
  createEmployee: (d: Partial<Employee>) => axios.post<Employee>(`${BASE}/employees`, d),
  updateEmployee: (id: number, d: Partial<Employee>) =>
    axios.put<Employee>(`${BASE}/employees/${id}`, d),
  getEndOfService: (id: number, asOfDate?: string) =>
    axios.get(`${BASE}/employees/${id}/end-of-service`, { params: { as_of_date: asOfDate } }),

  // Departments
  getDepartments: () => axios.get<Department[]>(`${BASE}/departments`),
  createDepartment: (d: Partial<Department>) => axios.post<Department>(`${BASE}/departments`, d),
  getDepartmentCosts: (id: number, year: number, month: number) =>
    axios.get(`${BASE}/departments/${id}/costs`, { params: { year, month } }),

  // Attendance
  checkIn: (d: { employeeId: number; recordDate: string; checkInTime: string }) =>
    axios.post<AttendanceRecord>(`${BASE}/attendance/check-in`, {
      employee_id: d.employeeId, record_date: d.recordDate, check_in_time: d.checkInTime,
    }),
  checkOut: (d: { employeeId: number; recordDate: string; checkOutTime: string }) =>
    axios.post<AttendanceRecord>(`${BASE}/attendance/check-out`, {
      employee_id: d.employeeId, record_date: d.recordDate, check_out_time: d.checkOutTime,
    }),
  getAttendanceSummary: (p?: { employee_id?: number; year?: number; month?: number }) =>
    axios.get(`${BASE}/attendance/summary`, { params: p }),
  approveOvertime: (recordId: number) =>
    axios.put<AttendanceRecord>(`${BASE}/attendance/${recordId}/approve`),

  // Leave
  getLeaves: (p?: { employee_id?: number; status?: LeaveStatus }) =>
    axios.get<LeaveRequest[]>(`${BASE}/leaves`, { params: p }),
  submitLeave: (d: Partial<LeaveRequest>) =>
    axios.post<LeaveRequest>(`${BASE}/leaves`, d),
  approveLeave: (id: number, notes?: string) =>
    axios.post<LeaveRequest>(`${BASE}/leaves/${id}/approve`, { notes }),
  rejectLeave: (id: number, reason: string) =>
    axios.post<LeaveRequest>(`${BASE}/leaves/${id}/reject`, { reason }),
  getLeaveBalance: (employeeId: number) =>
    axios.get(`${BASE}/leaves/balance/${employeeId}`),

  // Payroll
  getPayrollPeriods: () => axios.get<PayrollPeriod[]>(`${BASE}/payroll/periods`),
  createPayrollPeriod: (d: { year: number; month: number; startDate: string; endDate: string }) =>
    axios.post<PayrollPeriod>(`${BASE}/payroll/periods`, d),
  calculatePayroll: (periodId: number) =>
    axios.post<PayrollPeriod>(`${BASE}/payroll/periods/${periodId}/calculate`),
  getPayrollEntries: (periodId: number) =>
    axios.get<PayrollEntry[]>(`${BASE}/payroll/periods/${periodId}/entries`),
  adjustPayrollEntry: (entryId: number, d: Partial<PayrollEntry>) =>
    axios.put<PayrollEntry>(`${BASE}/payroll/entries/${entryId}`, d),
  approvePayroll: (periodId: number) =>
    axios.post<PayrollPeriod>(`${BASE}/payroll/periods/${periodId}/approve`),
  payPayroll: (periodId: number, bankCode?: string) =>
    axios.post<PayrollPeriod>(`${BASE}/payroll/periods/${periodId}/pay`,
      null, { params: { bank_account_code: bankCode } }),
  downloadPayslip: (entryId: number) =>
    axios.get(`${BASE}/payroll/payslips/${entryId}/pdf`, { responseType: 'blob' }),

  // Reports
  getHeadcount: () => axios.get(`${BASE}/reports/headcount`),
  getPayrollSummary: (year: number, month: number) =>
    axios.get(`${BASE}/reports/payroll-summary`, { params: { year, month } }),
  getTaxWithholding: (year: number, month: number) =>
    axios.get(`${BASE}/reports/tax-withholding`, { params: { year, month } }),
  getInsuranceSummary: (year: number, month: number) =>
    axios.get(`${BASE}/reports/insurance-summary`, { params: { year, month } }),
};


// ─────────────────────────────────────────────────────────────────────────────
// Payslip display helper (matches PDF layout)
// ─────────────────────────────────────────────────────────────────────────────

export function buildPayslipSections(entry: PayrollEntry): {
  earnings: { label: string; amount: number }[];
  deductions: { label: string; amount: number }[];
  net: number;
} {
  const n = (v: string) => parseFloat(v) || 0;
  return {
    earnings: [
      { label: 'حقوق پایه', amount: n(entry.baseSalary) },
      { label: 'حق مسکن', amount: n(entry.housingAllowance) },
      { label: 'حق خوار و بار', amount: n(entry.foodAllowance) },
      { label: 'کمک هزینه اولاد', amount: n(entry.childcareAllowance) },
      { label: 'اضافه‌کاری', amount: n(entry.overtimePay) },
      { label: 'پاداش', amount: n(entry.bonus) },
    ].filter(row => row.amount > 0),
    deductions: [
      { label: 'حق بیمه (۷٪)', amount: n(entry.insuranceEmployee) },
      { label: 'مالیات', amount: n(entry.tax) },
      { label: 'کسور مساعده', amount: n(entry.advanceDeduction) },
      { label: 'کسور وام', amount: n(entry.loanDeduction) },
      { label: 'سایر کسور', amount: n(entry.otherDeductions) },
    ].filter(row => row.amount > 0),
    net: n(entry.netSalary),
  };
}

export const periodStatusColors: Record<PayrollPeriodStatus, 'default' | 'warning' | 'success' | 'info' | 'error'> = {
  draft: 'default',
  processing: 'warning',
  approved: 'info',
  paid: 'success',
  closed: 'default',
};


// ─────────────────────────────────────────────────────────────────────────────
// Component structure
// ─────────────────────────────────────────────────────────────────────────────
//
// src/pages/hr/
// ├── HRPage.tsx                    ← tab container
// ├── EmployeesTab.tsx              ← DataGrid + onboard button
// ├── EmployeeForm.tsx              ← personal + employment + financial fields
// ├── EmployeeProfile.tsx           ← full view with contracts, attendance, payslips
// ├── DepartmentsTab.tsx            ← tree view with headcount
// ├── AttendanceTab.tsx             ← monthly calendar per employee, check-in/out
// ├── LeaveTab.tsx                  ← leave requests + balance gauges
// ├── PayrollTab.tsx                ← period list with status pipeline
// ├── PayrollPeriodDetail.tsx       ← employee-by-employee grid, adjust form
// ├── PayslipView.tsx               ← formatted payslip with Fa/En toggle
// └── HRReports.tsx                 ← headcount, payroll summary, tax, insurance
//
// Key UX patterns:
// • Payroll pipeline: DRAFT → (Calculate) → DRAFT → (Approve) → APPROVED → (Pay) → PAID
// • Payslip: bilingual (Fa/En), print-ready layout using CSS print media query
// • Leave calendar: colour-coded by type, shows team view per department
// • Attendance: heat-map calendar, flag late/early/absent in red
// • Tax report: export to Excel for سازمان امور مالیاتی submission
// • Insurance report: export to Excel for سازمان تأمین اجتماعی submission
// • All amounts: format as fa-IR locale (Persian numerals optional, controlled by user pref)
