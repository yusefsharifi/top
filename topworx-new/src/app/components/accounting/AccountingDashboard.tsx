import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  Receipt as ReceiptIcon,
  Sync as SyncIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { AccountingStats } from '../../../types/accounting';
import { accountingApi } from '../../../api/accounting';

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
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export const AccountingDashboard: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<AccountingStats | null>(null);
  const [cashFlowData, setCashFlowData] = useState<any[]>([]);
  const [balanceSheetData, setBalanceSheetData] = useState<any[]>([]);
  const [incomeData, setIncomeData] = useState<any[]>([]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load basic stats
      const statsResponse = await accountingApi.stats.getDashboard();
      setStats(statsResponse.data);

      // Load cash flow data (mock data for now)
      setCashFlowData([
        { month: 'فروردین', operating: 1200000, investing: -500000, financing: 300000 },
        { month: 'اردیبهشت', operating: 1400000, investing: -600000, financing: 400000 },
        { month: 'خرداد', operating: 1100000, investing: -400000, financing: 200000 },
        { month: 'تیر', operating: 1600000, investing: -700000, financing: 500000 },
        { month: 'مرداد', operating: 1300000, investing: -550000, financing: 350000 },
        { month: 'شهریور', operating: 1500000, investing: -650000, financing: 450000 },
      ]);

      // Load balance sheet data
      setBalanceSheetData([
        { category: 'دارایی‌های جاری', amount: 2500000, percentage: 40 },
        { category: 'دارایی‌های ثابت', amount: 3000000, percentage: 48 },
        { category: 'سایر دارایی‌ها', amount: 700000, percentage: 12 },
      ]);

      // Load income data
      setIncomeData([
        { month: 'فروردین', revenue: 2000000, expenses: 1500000, profit: 500000 },
        { month: 'اردیبهشت', revenue: 2200000, expenses: 1600000, profit: 600000 },
        { month: 'خرداد', revenue: 1800000, expenses: 1400000, profit: 400000 },
        { month: 'تیر', revenue: 2400000, expenses: 1700000, profit: 700000 },
        { month: 'مرداد', revenue: 2100000, expenses: 1550000, profit: 550000 },
        { month: 'شهریور', revenue: 2300000, expenses: 1650000, profit: 650000 },
      ]);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!stats) {
    return (
      <Alert severity="error">
        خطا در بارگذاری اطلاعات داشبورد
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          داشبورد حسابداری
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="بارگذاری مجدد">
            <IconButton onClick={loadDashboardData} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="دانلود گزارش">
            <IconButton>
              <DownloadIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AccountBalanceIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(stats.total_assets)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل دارایی‌ها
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
                    {formatCurrency(stats.net_income)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    سود خالص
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
                <ReceiptIcon sx={{ fontSize: 32, color: 'info.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(stats.cash_balance)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    موجودی نقدی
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
                <SyncIcon sx={{ fontSize: 32, color: 'warning.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(stats.accounts_receivable)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    حساب‌های دریافتنی
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Financial Summary */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          خلاصه مالی
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            label={`بدهی‌ها: ${formatCurrency(stats.total_liabilities)}`}
            color="error"
            variant="outlined"
          />
          <Chip
            label={`سرمایه: ${formatCurrency(stats.total_equity)}`}
            color="primary"
            variant="outlined"
          />
          <Chip
            label={`حساب‌های پرداختنی: ${formatCurrency(stats.accounts_payable)}`}
            color="warning"
            variant="outlined"
          />
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="dashboard tabs">
            <Tab label="جریان نقدی" />
            <Tab label="ترازنامه" />
            <Tab label="صورت سود و زیان" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ height: 400 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cashFlowData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Line type="monotone" dataKey="operating" stroke="#8884d8" name="فعالیت‌های عملیاتی" />
                <Line type="monotone" dataKey="investing" stroke="#82ca9d" name="فعالیت‌های سرمایه‌گذاری" />
                <Line type="monotone" dataKey="financing" stroke="#ffc658" name="فعالیت‌های تأمین مالی" />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ height: 400 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={balanceSheetData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="amount"
                >
                  {balanceSheetData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box sx={{ height: 400 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="revenue" fill="#8884d8" name="درآمد" />
                <Bar dataKey="expenses" fill="#82ca9d" name="هزینه" />
                <Bar dataKey="profit" fill="#ffc658" name="سود" />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </TabPanel>
      </Paper>

      {/* Quick Actions */}
      <Paper sx={{ p: 2, mt: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          عملیات سریع
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button variant="outlined" startIcon={<VisibilityIcon />}>
            مشاهده ترازنامه
          </Button>
          <Button variant="outlined" startIcon={<ReceiptIcon />}>
            ثبت سند جدید
          </Button>
          <Button variant="outlined" startIcon={<SyncIcon />}>
            تطبیق بانکی
          </Button>
          <Button variant="outlined" startIcon={<DownloadIcon />}>
            دانلود گزارش
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}; 