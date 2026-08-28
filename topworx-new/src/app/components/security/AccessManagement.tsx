import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  LinearProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  FormControlLabel,
  Switch,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Security,
  Person,
  Group,
  Lock,
  Visibility,
  VisibilityOff,
  Edit,
  Delete,
  Add,
  ExpandMore,
  CheckCircle,
  Cancel,
  Warning,
  AdminPanelSettings,
  SupervisorAccount,
  ManageAccounts,
  AccountCircle,
  GuestAccount,
} from '@mui/icons-material';

// تعریف تمام ماژول‌ها و زیرسیستم‌ها
const allModules = [
  {
    name: 'Dashboard',
    label: 'داشبورد',
    icon: 'Dashboard',
    submodules: [
      { name: 'main_dashboard', label: 'داشبورد اصلی', permissions: ['view', 'edit'] },
      { name: 'analytics_dashboard', label: 'داشبورد تحلیلی', permissions: ['view', 'edit'] },
    ]
  },
  {
    name: 'CRM',
    label: 'مدیریت روابط مشتریان',
    icon: 'People',
    submodules: [
      { name: 'customers', label: 'مشتریان', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'opportunities', label: 'فرصت‌های فروش', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'leads', label: 'لیدها', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'activities', label: 'فعالیت‌های فروش', permissions: ['view', 'create', 'edit'] },
    ]
  },
  {
    name: 'Inventory',
    label: 'انبار و کالا',
    icon: 'Inventory',
    submodules: [
      { name: 'products', label: 'محصولات', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'stock_control', label: 'کنترل موجودی', permissions: ['view', 'edit'] },
      { name: 'suppliers', label: 'تامین‌کنندگان', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'supply_chain', label: 'زنجیره تامین', permissions: ['view', 'edit'] },
      { name: 'demand_forecasting', label: 'پیش‌بینی تقاضا', permissions: ['view', 'edit'] },
      { name: 'inventory_optimization', label: 'بهینه‌سازی موجودی', permissions: ['view', 'edit'] },
    ]
  },
  {
    name: 'Finance',
    label: 'مالی و حسابداری',
    icon: 'AccountBalance',
    submodules: [
      { name: 'accounts', label: 'حساب‌ها', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'budget', label: 'بودجه‌بندی', permissions: ['view', 'create', 'edit'] },
      { name: 'financial_reports', label: 'گزارش‌های مالی', permissions: ['view', 'create'] },
      { name: 'financial_analysis', label: 'تحلیل مالی', permissions: ['view', 'edit'] },
    ]
  },
  {
    name: 'Accounting',
    label: 'حسابداری',
    icon: 'Book',
    submodules: [
      { name: 'general_ledger', label: 'دفتر کل', permissions: ['view', 'create', 'edit'] },
      { name: 'journal', label: 'دفتر روزنامه', permissions: ['view', 'create', 'edit'] },
      { name: 'trial_balance', label: 'تراز آزمایشی', permissions: ['view'] },
      { name: 'accounting_reports', label: 'گزارش‌های حسابداری', permissions: ['view', 'create'] },
    ]
  },
  {
    name: 'HR',
    label: 'منابع انسانی',
    icon: 'Group',
    submodules: [
      { name: 'employees', label: 'کارکنان', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'attendance', label: 'حضور و غیاب', permissions: ['view', 'edit'] },
      { name: 'leave_management', label: 'مدیریت مرخصی', permissions: ['view', 'create', 'edit'] },
      { name: 'payroll', label: 'حقوق و دستمزد', permissions: ['view', 'edit'] },
      { name: 'performance', label: 'ارزیابی عملکرد', permissions: ['view', 'create', 'edit'] },
      { name: 'training', label: 'آموزش', permissions: ['view', 'create', 'edit'] },
      { name: 'recruitment', label: 'استخدام', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'benefits', label: 'مزایا', permissions: ['view', 'create', 'edit'] },
    ]
  },
  {
    name: 'Sales',
    label: 'فروش',
    icon: 'ShoppingCart',
    submodules: [
      { name: 'sales_dashboard', label: 'داشبورد فروش', permissions: ['view', 'edit'] },
      { name: 'order_management', label: 'مدیریت سفارشات', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'product_catalog', label: 'کاتالوگ محصولات', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'sales_analytics', label: 'تحلیل فروش', permissions: ['view', 'edit'] },
      { name: 'customers_table', label: 'جدول مشتریان', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'leads_table', label: 'جدول لیدها', permissions: ['view', 'create', 'edit', 'delete'] },
    ]
  },
  {
    name: 'Purchase',
    label: 'خرید',
    icon: 'ShoppingCart',
    submodules: [
      { name: 'purchase_requests', label: 'درخواست‌های خرید', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'suppliers', label: 'تامین‌کنندگان', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'pricing', label: 'قیمت‌گذاری', permissions: ['view', 'edit'] },
      { name: 'quality_control', label: 'کنترل کیفیت', permissions: ['view', 'edit'] },
    ]
  },
  {
    name: 'Procurement',
    label: 'تأمین و خرید',
    icon: 'LocalShipping',
    submodules: [
      { name: 'procurement_strategy', label: 'استراتژی تامین', permissions: ['view', 'edit'] },
      { name: 'contracts', label: 'مدیریت قراردادها', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'cost_analysis', label: 'تحلیل هزینه‌ها', permissions: ['view', 'edit'] },
      { name: 'procurement_reports', label: 'گزارش‌های تامین', permissions: ['view', 'create'] },
    ]
  },
  {
    name: 'Quality',
    label: 'کیفیت',
    icon: 'Quality',
    submodules: [
      { name: 'quality_dashboard', label: 'داشبورد کیفیت', permissions: ['view', 'edit'] },
      { name: 'inspection_management', label: 'مدیریت بازرسی‌ها', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'defect_management', label: 'مدیریت نقص‌ها', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'quality_standards', label: 'استانداردهای کیفیت', permissions: ['view', 'edit'] },
      { name: 'quality_reports', label: 'گزارش‌های کیفیت', permissions: ['view', 'create'] },
    ]
  },
  {
    name: 'Projects',
    label: 'مدیریت پروژه',
    icon: 'Assignment',
    submodules: [
      { name: 'project_management', label: 'مدیریت پروژه‌ها', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'project_teams', label: 'تیم‌های پروژه', permissions: ['view', 'create', 'edit'] },
      { name: 'scheduling', label: 'زمان‌بندی', permissions: ['view', 'edit'] },
      { name: 'project_budget', label: 'بودجه پروژه', permissions: ['view', 'edit'] },
      { name: 'project_reports', label: 'گزارش‌های پروژه', permissions: ['view', 'create'] },
    ]
  },
  {
    name: 'BI',
    label: 'هوش تجاری',
    icon: 'Analytics',
    submodules: [
      { name: 'analytical_dashboards', label: 'داشبوردهای تحلیلی', permissions: ['view', 'edit'] },
      { name: 'advanced_reports', label: 'گزارش‌های پیشرفته', permissions: ['view', 'create'] },
      { name: 'trend_analysis', label: 'تحلیل روندها', permissions: ['view', 'edit'] },
      { name: 'kpi_management', label: 'مدیریت KPI', permissions: ['view', 'edit'] },
    ]
  },
  {
    name: 'AI',
    label: 'هوش مصنوعی',
    icon: 'Psychology',
    submodules: [
      { name: 'sales_prediction', label: 'پیش‌بینی فروش', permissions: ['view', 'edit'] },
      { name: 'customer_behavior', label: 'تحلیل رفتار مشتریان', permissions: ['view', 'edit'] },
      { name: 'process_optimization', label: 'بهینه‌سازی فرآیندها', permissions: ['view', 'edit'] },
      { name: 'chatbot', label: 'چت‌بات', permissions: ['view', 'edit'] },
    ]
  },
  {
    name: 'Reports',
    label: 'گزارشات',
    icon: 'Assessment',
    submodules: [
      { name: 'standard_reports', label: 'گزارش‌های استاندارد', permissions: ['view', 'create'] },
      { name: 'custom_reports', label: 'گزارش‌های سفارشی', permissions: ['view', 'create', 'edit'] },
      { name: 'report_export', label: 'خروجی گزارش‌ها', permissions: ['view'] },
      { name: 'report_scheduling', label: 'برنامه‌ریزی گزارش‌ها', permissions: ['view', 'edit'] },
    ]
  },
  {
    name: 'Tasks',
    label: 'وظایف',
    icon: 'Assignment',
    submodules: [
      { name: 'task_management', label: 'مدیریت وظایف', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'workflow', label: 'فرآیندهای کاری', permissions: ['view', 'edit'] },
      { name: 'task_calendar', label: 'تقویم وظایف', permissions: ['view', 'edit'] },
      { name: 'performance_reports', label: 'گزارش‌های عملکرد', permissions: ['view', 'create'] },
    ]
  },
  {
    name: 'Correspondence',
    label: 'نامه‌نگاری',
    icon: 'Mail',
    submodules: [
      { name: 'letter_management', label: 'مدیریت نامه‌ها', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'letter_templates', label: 'قالب‌های نامه', permissions: ['view', 'create', 'edit'] },
      { name: 'letter_tracking', label: 'پیگیری نامه‌ها', permissions: ['view', 'edit'] },
      { name: 'correspondence_reports', label: 'گزارش‌های مکاتبات', permissions: ['view', 'create'] },
    ]
  },
  {
    name: 'HSE',
    label: 'سلامت، ایمنی و محیط زیست',
    icon: 'Security',
    submodules: [
      { name: 'safety_management', label: 'مدیریت ایمنی', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'health_control', label: 'کنترل بهداشت', permissions: ['view', 'create', 'edit'] },
      { name: 'environment', label: 'محیط زیست', permissions: ['view', 'create', 'edit'] },
      { name: 'hse_reports', label: 'گزارش‌های HSE', permissions: ['view', 'create'] },
    ]
  },
  {
    name: 'Calendar',
    label: 'تقویم',
    icon: 'CalendarToday',
    submodules: [
      { name: 'organizational_calendar', label: 'تقویم سازمانی', permissions: ['view', 'create', 'edit'] },
      { name: 'planning', label: 'برنامه‌ریزی', permissions: ['view', 'create', 'edit'] },
      { name: 'reminders', label: 'یادآوری', permissions: ['view', 'create', 'edit'] },
      { name: 'synchronization', label: 'همگام‌سازی', permissions: ['view', 'edit'] },
    ]
  },
  {
    name: 'Documents',
    label: 'مستندات',
    icon: 'Description',
    submodules: [
      { name: 'document_management', label: 'مدیریت مستندات', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'version_control', label: 'کنترل نسخه‌ها', permissions: ['view', 'edit'] },
      { name: 'secure_access', label: 'دسترسی امن', permissions: ['view', 'edit'] },
      { name: 'digital_archive', label: 'آرشیو دیجیتال', permissions: ['view', 'create', 'edit'] },
    ]
  },
  {
    name: 'Settings',
    label: 'تنظیمات',
    icon: 'Settings',
    submodules: [
      { name: 'system_settings', label: 'تنظیمات سیستم', permissions: ['view', 'edit'] },
      { name: 'user_management', label: 'مدیریت کاربران', permissions: ['view', 'create', 'edit', 'delete'] },
      { name: 'module_settings', label: 'تنظیمات ماژول‌ها', permissions: ['view', 'edit'] },
      { name: 'backup_recovery', label: 'پشتیبان‌گیری', permissions: ['view', 'edit'] },
    ]
  },
];

// تعریف نقش‌های کاربری
const userRoles = [
  {
    id: 'super_admin',
    name: 'Super Admin',
    label: 'مدیر کل سیستم',
    description: 'دسترسی کامل به تمام ماژول‌ها و تنظیمات',
    permissions: ['all'],
    users: 3,
  },
  {
    id: 'module_admin',
    name: 'Module Admin',
    label: 'مدیر ماژول',
    description: 'دسترسی کامل به ماژول‌های مشخص شده',
    permissions: ['module_specific'],
    users: 25,
  },
  {
    id: 'manager',
    name: 'Manager',
    label: 'مدیر',
    description: 'دسترسی مدیریتی به بخش‌های مشخص شده',
    permissions: ['department'],
    users: 45,
  },
  {
    id: 'user',
    name: 'User',
    label: 'کاربر',
    description: 'دسترسی محدود به بخش‌های مشخص شده',
    permissions: ['limited'],
    users: 200,
  },
  {
    id: 'guest',
    name: 'Guest',
    label: 'مهمان',
    description: 'دسترسی فقط خواندن به بخش‌های مشخص شده',
    permissions: ['read_only'],
    users: 15,
  },
];

// تعریف کاربران نمونه
const mockUsers = [
  {
    id: 1,
    username: 'superadmin',
    fullName: 'مدیر کل سیستم',
    email: 'superadmin@topworx.com',
    role: 'super_admin',
    status: 'active',
    lastLogin: '1402/11/15 15:00',
    modules: allModules.map(m => ({ name: m.name, permissions: ['all'] })),
  },
  {
    id: 2,
    username: 'crm_admin',
    fullName: 'مدیر CRM',
    email: 'crm.admin@topworx.com',
    role: 'module_admin',
    status: 'active',
    lastLogin: '1402/11/15 14:45',
    modules: [
      { name: 'CRM', permissions: ['all'] },
      { name: 'Sales', permissions: ['view', 'create', 'edit'] },
    ],
  },
  {
    id: 3,
    username: 'finance_admin',
    fullName: 'مدیر مالی',
    email: 'finance.admin@topworx.com',
    role: 'module_admin',
    status: 'active',
    lastLogin: '1402/11/15 14:30',
    modules: [
      { name: 'Finance', permissions: ['all'] },
      { name: 'Accounting', permissions: ['all'] },
    ],
  },
  {
    id: 4,
    username: 'hr_admin',
    fullName: 'مدیر منابع انسانی',
    email: 'hr.admin@topworx.com',
    role: 'module_admin',
    status: 'active',
    lastLogin: '1402/11/15 14:15',
    modules: [
      { name: 'HR', permissions: ['all'] },
    ],
  },
  {
    id: 5,
    username: 'inventory_admin',
    fullName: 'مدیر انبار',
    email: 'inventory.admin@topworx.com',
    role: 'module_admin',
    status: 'active',
    lastLogin: '1402/11/15 14:00',
    modules: [
      { name: 'Inventory', permissions: ['all'] },
      { name: 'Purchase', permissions: ['view', 'create', 'edit'] },
    ],
  },
];

export const AccessManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedModule, setSelectedModule] = useState<string>('');
  const [tabValue, setTabValue] = useState(0);

  const handleEditUser = (user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUser(null);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'error';
      case 'module_admin': return 'warning';
      case 'manager': return 'primary';
      case 'user': return 'success';
      case 'guest': return 'info';
      default: return 'default';
    }
  };

  const getRoleText = (role: string) => {
    const roleObj = userRoles.find(r => r.id === role);
    return roleObj ? roleObj.label : 'نامشخص';
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'success' : 'error';
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          مدیریت دسترسی‌ها
        </Typography>
        <Box display="flex" gap={1}>
          <Button variant="outlined" startIcon={<Security />}>
            تنظیمات امنیتی
          </Button>
          <Button variant="contained" startIcon={<Add />}>
            کاربر جدید
          </Button>
        </Box>
      </Box>

      {/* Summary Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="primary" gutterBottom>
              {mockUsers.length}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کل کاربران
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="success.main" gutterBottom>
              {mockUsers.filter(u => u.status === 'active').length}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کاربران فعال
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="warning.main" gutterBottom>
              {allModules.length}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              ماژول‌های سیستم
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="info.main" gutterBottom>
              {userRoles.length}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              نقش‌های کاربری
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Card>
        <CardContent>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab label="کاربران و دسترسی‌ها" />
            <Tab label="نقش‌های کاربری" />
            <Tab label="ماژول‌ها و مجوزها" />
          </Tabs>

          <Box sx={{ mt: 2 }}>
            {tabValue === 0 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  مدیریت کاربران
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>کاربر</TableCell>
                        <TableCell>نقش</TableCell>
                        <TableCell>وضعیت</TableCell>
                        <TableCell>ماژول‌های دسترسی</TableCell>
                        <TableCell>آخرین ورود</TableCell>
                        <TableCell>عملیات</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {mockUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                {user.fullName}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                {user.email}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={getRoleText(user.role)}
                              color={getRoleColor(user.role) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={user.status === 'active' ? 'فعال' : 'غیرفعال'}
                              color={getStatusColor(user.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Box display="flex" gap={0.5} flexWrap="wrap">
                              {user.modules.slice(0, 3).map((module, index) => (
                                <Chip
                                  key={index}
                                  label={module.name}
                                  size="small"
                                  variant="outlined"
                                />
                              ))}
                              {user.modules.length > 3 && (
                                <Chip
                                  label={`+${user.modules.length - 3}`}
                                  size="small"
                                  color="primary"
                                />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>{user.lastLogin}</TableCell>
                          <TableCell>
                            <Box display="flex" gap={1}>
                              <IconButton size="small" color="primary" onClick={() => handleEditUser(user)}>
                                <Edit />
                              </IconButton>
                              <IconButton size="small" color="secondary">
                                <Visibility />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {tabValue === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  نقش‌های کاربری
                </Typography>
                <Grid container spacing={3}>
                  {userRoles.map((role) => (
                    <Grid item xs={12} md={6} key={role.id}>
                      <Paper sx={{ p: 2 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                          <Typography variant="h6" color="primary">
                            {role.label}
                          </Typography>
                          <Chip label={`${role.users} کاربر`} size="small" color="primary" />
                        </Box>
                        <Typography variant="body2" color="textSecondary" mb={2}>
                          {role.description}
                        </Typography>
                        <Box display="flex" gap={1}>
                          <Button variant="outlined" size="small">
                            ویرایش نقش
                          </Button>
                          <Button variant="outlined" size="small">
                            مدیریت مجوزها
                          </Button>
                        </Box>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {tabValue === 2 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  ماژول‌ها و مجوزها
                </Typography>
                {allModules.map((module) => (
                  <Accordion key={module.name} sx={{ mb: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                        <Typography variant="h6">{module.label}</Typography>
                        <Chip label={`${module.submodules.length} زیرماژول`} size="small" />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Grid container spacing={2}>
                        {module.submodules.map((submodule) => (
                          <Grid item xs={12} md={6} key={submodule.name}>
                            <Paper sx={{ p: 2 }}>
                              <Typography variant="subtitle2" gutterBottom>
                                {submodule.label}
                              </Typography>
                              <Box display="flex" gap={1} flexWrap="wrap">
                                {submodule.permissions.map((permission) => (
                                  <Chip
                                    key={permission}
                                    label={permission === 'view' ? 'مشاهده' : 
                                           permission === 'create' ? 'ایجاد' :
                                           permission === 'edit' ? 'ویرایش' :
                                           permission === 'delete' ? 'حذف' : permission}
                                    size="small"
                                    color={permission === 'view' ? 'success' :
                                           permission === 'create' ? 'primary' :
                                           permission === 'edit' ? 'warning' :
                                           permission === 'delete' ? 'error' : 'default'}
                                  />
                                ))}
                              </Box>
                            </Paper>
                          </Grid>
                        ))}
                      </Grid>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          ویرایش دسترسی‌های کاربر: {selectedUser?.fullName}
        </DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نام کامل"
                  value={selectedUser.fullName}
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ایمیل"
                  value={selectedUser.email}
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نقش کاربری</InputLabel>
                  <Select
                    value={selectedUser.role}
                    label="نقش کاربری"
                  >
                    {userRoles.map((role) => (
                      <MenuItem key={role.id} value={role.id}>
                        {role.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>وضعیت</InputLabel>
                  <Select
                    value={selectedUser.status}
                    label="وضعیت"
                  >
                    <MenuItem value="active">فعال</MenuItem>
                    <MenuItem value="inactive">غیرفعال</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  دسترسی به ماژول‌ها:
                </Typography>
                <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                  {allModules.map((module) => (
                    <FormControlLabel
                      key={module.name}
                      control={
                        <Checkbox
                          checked={selectedUser.modules.some((m: any) => m.name === module.name)}
                        />
                      }
                      label={module.label}
                    />
                  ))}
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>انصراف</Button>
          <Button variant="contained">
            ذخیره تغییرات
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}; 