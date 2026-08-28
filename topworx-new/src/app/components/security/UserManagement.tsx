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
  Stepper,
  Step,
  StepLabel,
  StepContent,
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
  Key,
  Email,
  Phone,
  LocationOn,
  Work,
  School,
} from '@mui/icons-material';

// تعریف تمام ماژول‌ها برای دسترسی ادمین
const allSystemModules = [
  { name: 'Dashboard', label: 'داشبورد', icon: 'Dashboard' },
  { name: 'CRM', label: 'مدیریت روابط مشتریان', icon: 'People' },
  { name: 'Inventory', label: 'انبار و کالا', icon: 'Inventory' },
  { name: 'Finance', label: 'مالی و حسابداری', icon: 'AccountBalance' },
  { name: 'Accounting', label: 'حسابداری', icon: 'Book' },
  { name: 'HR', label: 'منابع انسانی', icon: 'Group' },
  { name: 'Sales', label: 'فروش', icon: 'ShoppingCart' },
  { name: 'Purchase', label: 'خرید', icon: 'ShoppingCart' },
  { name: 'Procurement', label: 'تأمین و خرید', icon: 'LocalShipping' },
  { name: 'Quality', label: 'کیفیت', icon: 'Quality' },
  { name: 'Projects', label: 'مدیریت پروژه', icon: 'Assignment' },
  { name: 'BI', label: 'هوش تجاری', icon: 'Analytics' },
  { name: 'AI', label: 'هوش مصنوعی', icon: 'Psychology' },
  { name: 'Reports', label: 'گزارشات', icon: 'Assessment' },
  { name: 'Tasks', label: 'وظایف', icon: 'Assignment' },
  { name: 'Correspondence', label: 'نامه‌نگاری', icon: 'Mail' },
  { name: 'HSE', label: 'سلامت، ایمنی و محیط زیست', icon: 'Security' },
  { name: 'Calendar', label: 'تقویم', icon: 'CalendarToday' },
  { name: 'Documents', label: 'مستندات', icon: 'Description' },
  { name: 'Settings', label: 'تنظیمات', icon: 'Settings' },
];

// تعریف نقش‌های کاربری
const userRoles = [
  {
    id: 'super_admin',
    name: 'Super Admin',
    label: 'مدیر کل سیستم',
    description: 'دسترسی کامل به تمام ماژول‌ها و تنظیمات سیستم',
    permissions: ['all'],
    color: 'error',
  },
  {
    id: 'module_admin',
    name: 'Module Admin',
    label: 'مدیر ماژول',
    description: 'دسترسی کامل به ماژول‌های مشخص شده',
    permissions: ['module_specific'],
    color: 'warning',
  },
  {
    id: 'manager',
    name: 'Manager',
    label: 'مدیر',
    description: 'دسترسی مدیریتی به بخش‌های مشخص شده',
    permissions: ['department'],
    color: 'primary',
  },
  {
    id: 'user',
    name: 'User',
    label: 'کاربر',
    description: 'دسترسی محدود به بخش‌های مشخص شده',
    permissions: ['limited'],
    color: 'success',
  },
  {
    id: 'guest',
    name: 'Guest',
    label: 'مهمان',
    description: 'دسترسی فقط خواندن به بخش‌های مشخص شده',
    permissions: ['read_only'],
    color: 'info',
  },
];

// کاربران نمونه
const mockUsers = [
  {
    id: 1,
    username: 'superadmin',
    fullName: 'مدیر کل سیستم',
    email: 'superadmin@topworx.com',
    phone: '09123456789',
    department: 'IT',
    role: 'super_admin',
    status: 'active',
    lastLogin: '1402/11/15 15:00',
    createdDate: '1402/01/01',
    modules: allSystemModules.map(m => ({ name: m.name, permissions: ['all'] })),
    profile: {
      avatar: '/avatars/admin.jpg',
      bio: 'مدیر کل سیستم با دسترسی کامل به تمام ماژول‌ها',
      skills: ['System Administration', 'Security', 'Database Management'],
      education: 'کارشناسی ارشد مهندسی نرم‌افزار',
      experience: '10 سال',
    },
  },
  {
    id: 2,
    username: 'crm_admin',
    fullName: 'مدیر CRM',
    email: 'crm.admin@topworx.com',
    phone: '09187654321',
    department: 'Sales',
    role: 'module_admin',
    status: 'active',
    lastLogin: '1402/11/15 14:45',
    createdDate: '1402/03/15',
    modules: [
      { name: 'CRM', permissions: ['all'] },
      { name: 'Sales', permissions: ['view', 'create', 'edit'] },
      { name: 'Reports', permissions: ['view', 'create'] },
    ],
    profile: {
      avatar: '/avatars/crm-admin.jpg',
      bio: 'مدیر بخش CRM و فروش',
      skills: ['CRM Management', 'Sales', 'Customer Relations'],
      education: 'کارشناسی مدیریت بازرگانی',
      experience: '5 سال',
    },
  },
  {
    id: 3,
    username: 'finance_admin',
    fullName: 'مدیر مالی',
    email: 'finance.admin@topworx.com',
    phone: '09111111111',
    department: 'Finance',
    role: 'module_admin',
    status: 'active',
    lastLogin: '1402/11/15 14:30',
    createdDate: '1402/02/20',
    modules: [
      { name: 'Finance', permissions: ['all'] },
      { name: 'Accounting', permissions: ['all'] },
      { name: 'Reports', permissions: ['view', 'create'] },
    ],
    profile: {
      avatar: '/avatars/finance-admin.jpg',
      bio: 'مدیر بخش مالی و حسابداری',
      skills: ['Financial Management', 'Accounting', 'Budgeting'],
      education: 'کارشناسی ارشد حسابداری',
      experience: '8 سال',
    },
  },
  {
    id: 4,
    username: 'hr_admin',
    fullName: 'مدیر منابع انسانی',
    email: 'hr.admin@topworx.com',
    phone: '09122222222',
    department: 'HR',
    role: 'module_admin',
    status: 'active',
    lastLogin: '1402/11/15 14:15',
    createdDate: '1402/04/10',
    modules: [
      { name: 'HR', permissions: ['all'] },
      { name: 'Reports', permissions: ['view', 'create'] },
    ],
    profile: {
      avatar: '/avatars/hr-admin.jpg',
      bio: 'مدیر بخش منابع انسانی',
      skills: ['HR Management', 'Recruitment', 'Performance Management'],
      education: 'کارشناسی مدیریت منابع انسانی',
      experience: '6 سال',
    },
  },
  {
    id: 5,
    username: 'inventory_admin',
    fullName: 'مدیر انبار',
    email: 'inventory.admin@topworx.com',
    phone: '09133333333',
    department: 'Operations',
    role: 'module_admin',
    status: 'active',
    lastLogin: '1402/11/15 14:00',
    createdDate: '1402/05/05',
    modules: [
      { name: 'Inventory', permissions: ['all'] },
      { name: 'Purchase', permissions: ['view', 'create', 'edit'] },
      { name: 'Procurement', permissions: ['view', 'edit'] },
    ],
    profile: {
      avatar: '/avatars/inventory-admin.jpg',
      bio: 'مدیر بخش انبار و تدارکات',
      skills: ['Inventory Management', 'Supply Chain', 'Logistics'],
      education: 'کارشناسی مهندسی صنایع',
      experience: '7 سال',
    },
  },
];

export const UserManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [newUser, setNewUser] = useState({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    department: '',
    role: 'user',
    status: 'active',
    password: '',
    confirmPassword: '',
    selectedModules: [],
  });

  const steps = [
    'اطلاعات پایه',
    'نقش و دسترسی‌ها',
    'تنظیمات امنیتی',
    'تأیید نهایی',
  ];

  const handleCreateAdmin = () => {
    setSelectedUser(null);
    setNewUser({
      username: '',
      fullName: '',
      email: '',
      phone: '',
      department: '',
      role: 'super_admin',
      status: 'active',
      password: '',
      confirmPassword: '',
      selectedModules: allSystemModules.map(m => m.name),
    });
    setOpenDialog(true);
  };

  const handleEditUser = (user: any) => {
    setSelectedUser(user);
    setNewUser({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      department: user.department,
      role: user.role,
      status: user.status,
      password: '',
      confirmPassword: '',
      selectedModules: user.modules.map((m: any) => m.name),
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUser(null);
    setActiveStep(0);
    setNewUser({
      username: '',
      fullName: '',
      email: '',
      phone: '',
      department: '',
      role: 'user',
      status: 'active',
      password: '',
      confirmPassword: '',
      selectedModules: [],
    });
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSaveUser = () => {
    // در اینجا کاربر ذخیره می‌شود
    handleCloseDialog();
  };

  const getRoleColor = (role: string) => {
    const roleObj = userRoles.find(r => r.id === role);
    return roleObj ? roleObj.color : 'default';
  };

  const getRoleText = (role: string) => {
    const roleObj = userRoles.find(r => r.id === role);
    return roleObj ? roleObj.label : 'نامشخص';
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'success' : 'error';
  };

  const departments = [
    'IT',
    'Sales',
    'Finance',
    'HR',
    'Operations',
    'Marketing',
    'Customer Service',
    'Research & Development',
  ];

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          مدیریت کاربران
        </Typography>
        <Box display="flex" gap={1}>
          <Button variant="outlined" startIcon={<Security />}>
            تنظیمات امنیتی
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={handleCreateAdmin}>
            ایجاد کاربر ادمین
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
              {mockUsers.filter(u => u.role === 'super_admin' || u.role === 'module_admin').length}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کاربران ادمین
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

      {/* Users Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            لیست کاربران
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>کاربر</TableCell>
                  <TableCell>نقش</TableCell>
                  <TableCell>بخش</TableCell>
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
                      <Box display="flex" alignItems="center" gap={1}>
                        <AccountCircle />
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {user.fullName}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {user.email}
                          </Typography>
                        </Box>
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
                      <Typography variant="body2">{user.department}</Typography>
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
        </CardContent>
      </Card>

      {/* User Roles Overview */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          نقش‌های کاربری
        </Typography>
        <Grid container spacing={3}>
          {userRoles.map((role) => (
            <Grid item xs={12} md={4} key={role.id}>
              <Paper sx={{ p: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6" color="primary">
                    {role.label}
                  </Typography>
                  <Chip
                    label={`${mockUsers.filter(u => u.role === role.id).length} کاربر`}
                    size="small"
                    color={role.color as any}
                  />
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

      {/* Create/Edit User Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedUser ? 'ویرایش کاربر' : 'ایجاد کاربر ادمین جدید'}
        </DialogTitle>
        <DialogContent>
          <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {activeStep === 0 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نام کاربری"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نام کامل"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ایمیل"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="شماره تماس"
                  value={newUser.phone}
                  onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>بخش</InputLabel>
                  <Select
                    value={newUser.department}
                    label="بخش"
                    onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                  >
                    {departments.map((dept) => (
                      <MenuItem key={dept} value={dept}>
                        {dept}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>وضعیت</InputLabel>
                  <Select
                    value={newUser.status}
                    label="وضعیت"
                    onChange={(e) => setNewUser({ ...newUser, status: e.target.value })}
                  >
                    <MenuItem value="active">فعال</MenuItem>
                    <MenuItem value="inactive">غیرفعال</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}

          {activeStep === 1 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نقش کاربری</InputLabel>
                  <Select
                    value={newUser.role}
                    label="نقش کاربری"
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  >
                    {userRoles.map((role) => (
                      <MenuItem key={role.id} value={role.id}>
                        {role.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  دسترسی به ماژول‌ها:
                </Typography>
                <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                  {allSystemModules.map((module) => (
                    <FormControlLabel
                      key={module.name}
                      control={
                        <Checkbox
                          checked={newUser.selectedModules.includes(module.name)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewUser({
                                ...newUser,
                                selectedModules: [...newUser.selectedModules, module.name]
                              });
                            } else {
                              setNewUser({
                                ...newUser,
                                selectedModules: newUser.selectedModules.filter(m => m !== module.name)
                              });
                            }
                          }}
                        />
                      }
                      label={module.label}
                    />
                  ))}
                </Box>
              </Grid>
            </Grid>
          )}

          {activeStep === 2 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="رمز عبور"
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تأیید رمز عبور"
                  type="password"
                  value={newUser.confirmPassword}
                  onChange={(e) => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="فعال‌سازی احراز هویت دو مرحله‌ای"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="ارسال ایمیل تأیید"
                />
              </Grid>
            </Grid>
          )}

          {activeStep === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                خلاصه اطلاعات کاربر
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2">
                    <strong>نام کاربری:</strong> {newUser.username}
                  </Typography>
                  <Typography variant="body2">
                    <strong>نام کامل:</strong> {newUser.fullName}
                  </Typography>
                  <Typography variant="body2">
                    <strong>ایمیل:</strong> {newUser.email}
                  </Typography>
                  <Typography variant="body2">
                    <strong>نقش:</strong> {getRoleText(newUser.role)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2">
                    <strong>بخش:</strong> {newUser.department}
                  </Typography>
                  <Typography variant="body2">
                    <strong>وضعیت:</strong> {newUser.status === 'active' ? 'فعال' : 'غیرفعال'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>تعداد ماژول‌ها:</strong> {newUser.selectedModules.length}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>انصراف</Button>
          {activeStep !== 0 && (
            <Button onClick={handleBack}>قبلی</Button>
          )}
          {activeStep === steps.length - 1 ? (
            <Button onClick={handleSaveUser} variant="contained">
              {selectedUser ? 'ویرایش' : 'ایجاد'}
            </Button>
          ) : (
            <Button onClick={handleNext} variant="contained">
              بعدی
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}; 