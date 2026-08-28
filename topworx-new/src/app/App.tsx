// src/app/App.tsx
// ============================================================================
// Main Application Router - TOPWorX ERP
// تمام روت‌های ماژول‌های ERP با Auth Guard
// ============================================================================

import React, { Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AccessibilityProvider } from "./components/common/AccessibilityProvider";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { LoadingSpinner } from "./components/common/LoadingSpinner";
import { PrivateRoute } from "./components/common/PrivateRoute";
import { PublicRoute } from "./components/common/PublicRoute";
import { MainLayout } from "./components/layout/MainLayout";

// ── Auth Pages (بارگذاری فوری) ─────────────────────────────────────────────
import { LoginPage } from "./pages/auth/LoginPage";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage";

// ── Dashboard ──────────────────────────────────────────────────────────────
const WidgetManager = lazy(() =>
  import("./components/dashboard/WidgetManager").then(m => ({ default: m.WidgetManager }))
);

// ── Finance ────────────────────────────────────────────────────────────────
const FinanceDashboard = lazy(() =>
  import("./components/finance/FinanceDashboard").then(m => ({ default: m.FinanceDashboard }))
);

// ── Accounting ─────────────────────────────────────────────────────────────
const AccountingDashboard = lazy(() =>
  import("./components/accounting/AccountingDashboard").then(m => ({ default: m.AccountingDashboard }))
);

// ── AI ─────────────────────────────────────────────────────────────────────
const AIDashboard = lazy(() =>
  import("./components/ai/AIDashboard").then(m => ({ default: m.AIDashboard }))
);

// ── Correspondence ─────────────────────────────────────────────────────────
const CorrespondenceDashboard = lazy(() =>
  import("./components/correspondence/CorrespondenceDashboard").then(m => ({ default: m.CorrespondenceDashboard }))
);

// ── CRM ────────────────────────────────────────────────────────────────────
const CRMCustomerDetails = lazy(() =>
  import("./components/crm/CustomerDetails").then(m => ({ default: m.CRMCustomerDetails }))
);
const CRMCustomerForm = lazy(() =>
  import("./components/crm/CustomerForm").then(m => ({ default: m.CRMCustomerForm }))
);
const SalesOrdersTable = lazy(() =>
  import("./components/crm/SalesOrdersTable").then(m => ({ default: m.SalesOrdersTable }))
);
const SalesInvoicesTable = lazy(() =>
  import("./components/crm/SalesInvoicesTable").then(m => ({ default: m.SalesInvoicesTable }))
);

// ── Inventory ──────────────────────────────────────────────────────────────
const InventoryDashboard = lazy(() =>
  import("./components/inventory/InventoryDashboard").then(m => ({ default: m.InventoryDashboard }))
);
const ItemsList = lazy(() =>
  import("./components/inventory/ItemsList").then(m => ({ default: m.ItemsList }))
);
const ItemForm = lazy(() =>
  import("./components/inventory/ItemForm").then(m => ({ default: m.ItemForm }))
);
const WarehouseList = lazy(() =>
  import("./components/inventory/WarehouseList").then(m => ({ default: m.WarehouseList }))
);
const StockMovements = lazy(() =>
  import("./components/inventory/StockMovements").then(m => ({ default: m.StockMovements }))
);

// ── HR ─────────────────────────────────────────────────────────────────────
const HRDashboard = lazy(() =>
  import("./components/hr/HRDashboard").then(m => ({ default: m.HRDashboard }))
);
const EmployeeList = lazy(() =>
  import("./components/hr/EmployeeList").then(m => ({ default: m.EmployeeList }))
);
const EmployeeForm = lazy(() =>
  import("./components/hr/EmployeeForm").then(m => ({ default: m.EmployeeForm }))
);
const EmployeeDetails = lazy(() =>
  import("./components/hr/EmployeeDetails").then(m => ({ default: m.EmployeeDetails }))
);
const LeaveManagement = lazy(() =>
  import("./components/hr/LeaveManagement").then(m => ({ default: m.LeaveManagement }))
);

// ── Payroll ────────────────────────────────────────────────────────────────
const PayrollDashboard = lazy(() =>
  import("./components/payroll/PayrollDashboard").then(m => ({ default: m.PayrollDashboard }))
);
const PayrollList = lazy(() =>
  import("./components/payroll/PayrollList").then(m => ({ default: m.PayrollList }))
);
const PayslipDetails = lazy(() =>
  import("./components/payroll/PayslipDetails").then(m => ({ default: m.PayslipDetails }))
);

// ── Procurement ────────────────────────────────────────────────────────────
const ProcurementDashboard = lazy(() =>
  import("./components/procurement/ProcurementDashboard").then(m => ({ default: m.ProcurementDashboard }))
);
const PurchaseRequestList = lazy(() =>
  import("./components/procurement/PurchaseRequestList").then(m => ({ default: m.PurchaseRequestList }))
);
const PurchaseRequestForm = lazy(() =>
  import("./components/procurement/PurchaseRequestForm").then(m => ({ default: m.PurchaseRequestForm }))
);
const SupplierList = lazy(() =>
  import("./components/procurement/SupplierList").then(m => ({ default: m.SupplierList }))
);

// ── Budget ─────────────────────────────────────────────────────────────────
const BudgetDashboard = lazy(() =>
  import("./components/budget/BudgetDashboard").then(m => ({ default: m.BudgetDashboard }))
);
const BudgetList = lazy(() =>
  import("./components/budget/BudgetList").then(m => ({ default: m.BudgetList }))
);
const BudgetForm = lazy(() =>
  import("./components/budget/BudgetForm").then(m => ({ default: m.BudgetForm }))
);

// ── Assets ─────────────────────────────────────────────────────────────────
const AssetsDashboard = lazy(() =>
  import("./components/assets/AssetsDashboard").then(m => ({ default: m.AssetsDashboard }))
);
const AssetList = lazy(() =>
  import("./components/assets/AssetList").then(m => ({ default: m.AssetList }))
);
const AssetForm = lazy(() =>
  import("./components/assets/AssetForm").then(m => ({ default: m.AssetForm }))
);
const AssetDetails = lazy(() =>
  import("./components/assets/AssetDetails").then(m => ({ default: m.AssetDetails }))
);

// ── HSE ────────────────────────────────────────────────────────────────────
const HSEDashboard = lazy(() =>
  import("./components/hse/HSEDashboard").then(m => ({ default: m.HSEDashboard }))
);
const IncidentList = lazy(() =>
  import("./components/hse/IncidentList").then(m => ({ default: m.IncidentList }))
);
const IncidentForm = lazy(() =>
  import("./components/hse/IncidentForm").then(m => ({ default: m.IncidentForm }))
);
const SafetyChecklist = lazy(() =>
  import("./components/hse/SafetyChecklist").then(m => ({ default: m.SafetyChecklist }))
);

// ── Tasks ──────────────────────────────────────────────────────────────────
const TasksDashboard = lazy(() =>
  import("./components/tasks/TasksDashboard").then(m => ({ default: m.TasksDashboard }))
);
const TaskList = lazy(() =>
  import("./components/tasks/TaskList").then(m => ({ default: m.TaskList }))
);
const TaskForm = lazy(() =>
  import("./components/tasks/TaskForm").then(m => ({ default: m.TaskForm }))
);
const TaskDetails = lazy(() =>
  import("./components/tasks/TaskDetails").then(m => ({ default: m.TaskDetails }))
);

// ── Reports ────────────────────────────────────────────────────────────────
const ReportsDashboard = lazy(() =>
  import("./components/reports/ReportsDashboard").then(m => ({ default: m.ReportsDashboard }))
);
const ReportViewer = lazy(() =>
  import("./components/reports/ReportViewer").then(m => ({ default: m.ReportViewer }))
);

// ── BI ─────────────────────────────────────────────────────────────────────
const BIDashboard = lazy(() =>
  import("./components/bi/BIDashboard").then(m => ({ default: m.BIDashboard }))
);
const DrillDownAnalytics = lazy(() =>
  import("./components/bi/DrillDownAnalytics").then(m => ({ default: m.DrillDownAnalytics }))
);

// ── Settings ───────────────────────────────────────────────────────────────
const SettingsDashboard = lazy(() =>
  import("./components/settings/SettingsDashboard").then(m => ({ default: m.SettingsDashboard }))
);
const UserManagement = lazy(() =>
  import("./components/settings/UserManagement").then(m => ({ default: m.UserManagement }))
);
const RoleManagement = lazy(() =>
  import("./components/settings/RoleManagement").then(m => ({ default: m.RoleManagement }))
);

// ── Messages ───────────────────────────────────────────────────────────────
const MessagesPage = lazy(() =>
  import("./components/messages/MessagesPage").then(m => ({ default: m.MessagesPage }))
);
const ConversationView = lazy(() =>
  import("./components/messages/ConversationView").then(m => ({ default: m.ConversationView }))
);

// ── Documents (از نسخه دوم) ────────────────────────────────────────────────
const DocumentsPage = lazy(() => import("./pages/documents/DocumentsPage"));

// ── Contracts (از نسخه دوم) ────────────────────────────────────────────────
const ContractsPage = lazy(() => import("./pages/contracts/ContractsPage"));

// ── 404 ────────────────────────────────────────────────────────────────────
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then(m => ({ default: m.NotFoundPage }))
);

// ============================================================================
// App Component
// ============================================================================
const App: React.FC = () => {
  return (
    <AccessibilityProvider>
      <ErrorBoundary>
        <Router>
          <Suspense fallback={<LoadingSpinner fullScreen />}>
            <Routes>

              {/* ── Root redirect ─────────────────────────────────────────── */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* ── Public Routes ─────────────────────────────────────────── */}
              <Route element={<PublicRoute />}>
                <Route path="/login"           element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password"  element={<ResetPasswordPage />} />
              </Route>

              {/* ── Private Routes ────────────────────────────────────────── */}
              <Route element={<PrivateRoute />}>
                <Route element={<MainLayout />}>

                  {/* Dashboard */}
                  <Route path="/dashboard" element={<WidgetManager />} />

                  {/* Finance */}
                  <Route path="/finance"    element={<FinanceDashboard />} />

                  {/* Accounting */}
                  <Route path="/accounting" element={<AccountingDashboard />} />

                  {/* AI */}
                  <Route path="/ai"         element={<AIDashboard />} />

                  {/* Correspondence */}
                  <Route path="/correspondence" element={<CorrespondenceDashboard />} />

                  {/* CRM */}
                  <Route path="/crm/customers"              element={<CRMCustomerDetails />} />
                  <Route path="/crm/customers/new"          element={<CRMCustomerForm />} />
                  <Route path="/crm/customers/:id/edit"     element={<CRMCustomerForm />} />
                  <Route path="/crm/sales-orders"           element={<SalesOrdersTable />} />
                  <Route path="/crm/sales-invoices"         element={<SalesInvoicesTable />} />

                  {/* Inventory */}
                  <Route path="/inventory"                  element={<InventoryDashboard />} />
                  <Route path="/inventory/items"            element={<ItemsList />} />
                  <Route path="/inventory/items/new"        element={<ItemForm />} />
                  <Route path="/inventory/items/:id/edit"   element={<ItemForm />} />
                  <Route path="/inventory/warehouses"       element={<WarehouseList />} />
                  <Route path="/inventory/movements"        element={<StockMovements />} />

                  {/* HR */}
                  <Route path="/hr"                         element={<HRDashboard />} />
                  <Route path="/hr/employees"               element={<EmployeeList />} />
                  <Route path="/hr/employees/new"           element={<EmployeeForm />} />
                  <Route path="/hr/employees/:id"           element={<EmployeeDetails />} />
                  <Route path="/hr/employees/:id/edit"      element={<EmployeeForm />} />
                  <Route path="/hr/leaves"                  element={<LeaveManagement />} />

                  {/* Payroll */}
                  <Route path="/payroll"                    element={<PayrollDashboard />} />
                  <Route path="/payroll/list"               element={<PayrollList />} />
                  <Route path="/payroll/payslip/:id"        element={<PayslipDetails />} />

                  {/* Procurement */}
                  <Route path="/procurement"                element={<ProcurementDashboard />} />
                  <Route path="/procurement/requests"       element={<PurchaseRequestList />} />
                  <Route path="/procurement/requests/new"   element={<PurchaseRequestForm />} />
                  <Route path="/procurement/requests/:id/edit" element={<PurchaseRequestForm />} />
                  <Route path="/procurement/suppliers"      element={<SupplierList />} />

                  {/* Budget */}
                  <Route path="/budget"                     element={<BudgetDashboard />} />
                  <Route path="/budget/list"                element={<BudgetList />} />
                  <Route path="/budget/new"                 element={<BudgetForm />} />
                  <Route path="/budget/:id/edit"            element={<BudgetForm />} />

                  {/* Assets */}
                  <Route path="/assets"                     element={<AssetsDashboard />} />
                  <Route path="/assets/list"                element={<AssetList />} />
                  <Route path="/assets/new"                 element={<AssetForm />} />
                  <Route path="/assets/:id"                 element={<AssetDetails />} />
                  <Route path="/assets/:id/edit"            element={<AssetForm />} />

                  {/* HSE */}
                  <Route path="/hse"                        element={<HSEDashboard />} />
                  <Route path="/hse/incidents"              element={<IncidentList />} />
                  <Route path="/hse/incidents/new"          element={<IncidentForm />} />
                  <Route path="/hse/incidents/:id/edit"     element={<IncidentForm />} />
                  <Route path="/hse/safety-checklist"       element={<SafetyChecklist />} />

                  {/* Tasks */}
                  <Route path="/tasks"                      element={<TasksDashboard />} />
                  <Route path="/tasks/list"                 element={<TaskList />} />
                  <Route path="/tasks/new"                  element={<TaskForm />} />
                  <Route path="/tasks/:id"                  element={<TaskDetails />} />
                  <Route path="/tasks/:id/edit"             element={<TaskForm />} />

                  {/* Reports */}
                  <Route path="/reports"                    element={<ReportsDashboard />} />
                  <Route path="/reports/:reportType"        element={<ReportViewer />} />

                  {/* BI */}
                  <Route path="/bi"                         element={<BIDashboard />} />
                  <Route path="/bi/drill-down"              element={<DrillDownAnalytics />} />

                  {/* Documents */}
                  <Route path="/documents/*"                element={<DocumentsPage />} />

                  {/* Contracts */}
                  <Route path="/contracts/*"                element={<ContractsPage />} />

                  {/* Settings */}
                  <Route path="/settings"                   element={<SettingsDashboard />} />
                  <Route path="/settings/users"             element={<UserManagement />} />
                  <Route path="/settings/roles"             element={<RoleManagement />} />

                  {/* Messages */}
                  <Route path="/messages"                   element={<MessagesPage />} />
                  <Route path="/messages/:conversationId"   element={<ConversationView />} />

                </Route>
              </Route>

              {/* ── 404 ───────────────────────────────────────────────────── */}
              <Route path="*" element={<NotFoundPage />} />

            </Routes>
          </Suspense>
        </Router>
      </ErrorBoundary>
    </AccessibilityProvider>
  );
};

export default App;
