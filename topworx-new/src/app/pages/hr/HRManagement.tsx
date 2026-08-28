import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Alert,
  Snackbar,
  CircularProgress,
  Chip,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import {
  People as PeopleIcon,
  Business as BusinessIcon,
  Work as WorkIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material';
import { EmployeesTable } from '../../components/hr/EmployeesTable';
import { Recruitment } from '../../components/hr/Recruitment';
import { Training } from '../../components/hr/Training';
import { Performance } from '../../components/hr/Performance';
import { Attendance } from '../../components/hr/Attendance';
import { Benefits } from '../../components/hr/Benefits';
import { 
  Employee, 
  HRStats,
  HRFilters
} from '../../../types/hr';
import { hrApi } from '../../../api/hr';
import { useAuth } from '../../../core/auth/AuthContext';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`hr-tabpanel-${index}`}
      aria-labelledby={`hr-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export const HRManagement: React.FC = () => {
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<HRStats>({
    total_employees: 0,
    active_employees: 0,
    new_hires_this_month: 0,
    turnover_rate: 0,
    average_salary: 0,
    total_departments: 0,
    total_positions: 0,
    attendance_rate: 0,
  });
  const [filters, setFilters] = useState<HRFilters>({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(25);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({ open: false, message: '', severity: 'info' });

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const response = await hrApi.employees.getAll({
        ...filters,
        page: page + 1,
        limit,
      });
      setEmployees(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error('Error loading employees:', error);
      showSnackbar('خطا در بارگذاری کارمندان', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await hrApi.stats.getDashboard();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  useEffect(() => {
    if (tabValue === 0) {
      loadEmployees();
    }
    loadStats();
  }, [tabValue, page, limit, filters]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setPage(0);
  };

  const handleEmployeeEdit = (employee: Employee) => {
    showSnackbar(`ویرایش کارمند: ${employee.first_name} ${employee.last_name}`, 'info');
  };

  const handleEmployeeDelete = async (employee: Employee) => {
    if (!confirm(`آیا از حذف کارمند "${employee.first_name} ${employee.last_name}" اطمینان دارید؟`)) {
      return;
    }

    try {
      await hrApi.employees.delete(employee.id);
      showSnackbar('کارمند با موفقیت حذف شد', 'success');
      loadEmployees();
      loadStats();
    } catch (error) {
      console.error('Error deleting employee:', error);
      showSnackbar('خطا در حذف کارمند', 'error');
    }
  };

  const handleEmployeeView = (employee: Employee) => {
    showSnackbar(`مشاهده کارمند: ${employee.first_name} ${employee.last_name}`, 'info');
  };

  const handleEmployeeAdd = () => {
    showSnackbar('افزودن کارمند جدید', 'info');
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(0);
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleRefresh = () => {
    if (tabValue === 0) {
      loadEmployees();
    }
    loadStats();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <PeopleIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          <Box>
            <Typography variant="h4" component="h1">
              مدیریت منابع انسانی
            </Typography>
            <Typography variant="body2" color="text.secondary">
              مدیریت کارمندان، بخش‌ها، حضور و غیاب و حقوق
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="بارگذاری مجدد">
            <IconButton onClick={handleRefresh} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleEmployeeAdd}
            disabled={loading}
          >
            افزودن کارمند
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <PeopleIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {stats.total_employees}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل کارمندان
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TrendingUpIcon sx={{ fontSize: 32, color: 'success.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {stats.active_employees}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کارمندان فعال
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AssessmentIcon sx={{ fontSize: 32, color: 'info.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatPercentage(stats.attendance_rate)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    نرخ حضور
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <PaymentIcon sx={{ fontSize: 32, color: 'warning.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(stats.average_salary)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    متوسط حقوق
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
      </Grid>

      {/* HR Summary */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          خلاصه منابع انسانی
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            label={`کارمندان جدید این ماه: ${stats.new_hires_this_month}`}
            color="success"
            variant="outlined"
          />
          <Chip
            label={`نرخ جابجایی: ${formatPercentage(stats.turnover_rate)}`}
            color="warning"
            variant="outlined"
          />
          <Chip
            label={`تعداد بخش‌ها: ${stats.total_departments}`}
            color="primary"
            variant="outlined"
          />
          <Chip
            label={`تعداد سمت‌ها: ${stats.total_positions}`}
            color="info"
            variant="outlined"
          />
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="hr tabs">
            <Tab label="کارمندان" />
            <Tab label="بخش‌ها" />
            <Tab label="سمت‌ها" />
            <Tab label="حضور و غیاب" />
            <Tab label="مرخصی‌ها" />
            <Tab label="حقوق" />
            <Tab label="ارزیابی عملکرد" />
            <Tab label="آموزش" />
            <Tab label="استخدام" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <EmployeesTable
            employees={employees}
            loading={loading}
            onEdit={handleEmployeeEdit}
            onDelete={handleEmployeeDelete}
            onView={handleEmployeeView}
            onAdd={handleEmployeeAdd}
            onFiltersChange={setFilters}
            total={total}
            page={page}
            limit={limit}
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
            userRole={user?.role}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              مدیریت بخش‌ها
            </Typography>
            <Typography variant="body2" color="text.secondary">
              این بخش در حال توسعه است...
            </Typography>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              مدیریت سمت‌ها
            </Typography>
            <Typography variant="body2" color="text.secondary">
              این بخش در حال توسعه است...
            </Typography>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Attendance />
        </TabPanel>

        <TabPanel value={tabValue} index={4}>
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              مدیریت مرخصی‌ها
            </Typography>
            <Typography variant="body2" color="text.secondary">
              این بخش در حال توسعه است...
            </Typography>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={5}>
          <Benefits />
        </TabPanel>

        <TabPanel value={tabValue} index={6}>
          <Performance />
        </TabPanel>

        <TabPanel value={tabValue} index={7}>
          <Training />
        </TabPanel>

        <TabPanel value={tabValue} index={8}>
          <Recruitment />
        </TabPanel>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}; 