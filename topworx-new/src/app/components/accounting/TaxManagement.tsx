import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Button,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Receipt as ReceiptIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Payment as PaymentIcon,
  Warning as WarningIcon,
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
import { TaxCode, TaxTransaction } from '../../../types/accounting';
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
      id={`tax-tabpanel-${index}`}
      aria-labelledby={`tax-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export const TaxManagement: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [taxCodes, setTaxCodes] = useState<TaxCode[]>([]);
  const [taxTransactions, setTaxTransactions] = useState<TaxTransaction[]>([]);
  const [selectedTaxCode, setSelectedTaxCode] = useState<TaxCode | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [taxData, setTaxData] = useState<any[]>([]);
  const [taxTypeData, setTaxTypeData] = useState<any[]>([]);

  const loadTaxData = async () => {
    try {
      setLoading(true);
      
      // Load tax codes
      const codesResponse = await accountingApi.taxCodes.getAll({ limit: 100 });
      setTaxCodes(codesResponse.data);

      // Load tax transactions
      const transactionsResponse = await accountingApi.taxTransactions.getAll({ limit: 100 });
      setTaxTransactions(transactionsResponse.data);

      // Mock data for charts
      setTaxData([
        { month: 'فروردین', payable: 500000, receivable: 300000, net: 200000 },
        { month: 'اردیبهشت', payable: 600000, receivable: 400000, net: 200000 },
        { month: 'خرداد', payable: 450000, receivable: 350000, net: 100000 },
        { month: 'تیر', payable: 700000, receivable: 500000, net: 200000 },
        { month: 'مرداد', payable: 550000, receivable: 450000, net: 100000 },
        { month: 'شهریور', payable: 650000, receivable: 550000, net: 100000 },
      ]);

      setTaxTypeData([
        { type: 'مالیات بر ارزش افزوده', amount: 2500000, percentage: 45 },
        { type: 'مالیات بر درآمد', amount: 1800000, percentage: 32 },
        { type: 'مالیات بر دارایی', amount: 800000, percentage: 15 },
        { type: 'سایر مالیات‌ها', amount: 400000, percentage: 8 },
      ]);
    } catch (error) {
      console.error('Error loading tax data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTaxData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleViewTaxCode = (taxCode: TaxCode) => {
    setSelectedTaxCode(taxCode);
    setDialogOpen(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  const getTaxTypeColor = (type: string) => {
    switch (type) {
      case 'sales_tax': return 'primary';
      case 'purchase_tax': return 'secondary';
      case 'withholding_tax': return 'warning';
      default: return 'default';
    }
  };

  const getTaxTypeLabel = (type: string) => {
    switch (type) {
      case 'sales_tax': return 'مالیات فروش';
      case 'purchase_tax': return 'مالیات خرید';
      case 'withholding_tax': return 'مالیات کسر شده';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'paid': return 'success';
      case 'refunded': return 'info';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'در انتظار پرداخت';
      case 'paid': return 'پرداخت شده';
      case 'refunded': return 'بازپرداخت شده';
      default: return status;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          مدیریت مالیات
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="بارگذاری مجدد">
            <IconButton onClick={loadTaxData} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button variant="contained" startIcon={<AddIcon />}>
            افزودن کد مالیاتی جدید
          </Button>
        </Box>
      </Box>

      {/* Tax Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <ReceiptIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {taxCodes.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کدهای مالیاتی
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
                <TrendingUpIcon sx={{ fontSize: 32, color: 'error.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(taxTransactions.filter(t => t.type === 'output').reduce((sum, t) => sum + t.tax_amount, 0))}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    مالیات قابل پرداخت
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
                <TrendingDownIcon sx={{ fontSize: 32, color: 'success.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(taxTransactions.filter(t => t.type === 'input').reduce((sum, t) => sum + t.tax_amount, 0))}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    مالیات قابل استرداد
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
                    {taxTransactions.filter(t => t.status === 'pending').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    تراکنش‌های معلق
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
      </Grid>

      {/* Tax Charts */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          روند مالیات‌ها
        </Typography>
        <Box sx={{ height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={taxData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Line type="monotone" dataKey="payable" stroke="#ff0000" name="قابل پرداخت" />
              <Line type="monotone" dataKey="receivable" stroke="#00ff00" name="قابل استرداد" />
              <Line type="monotone" dataKey="net" stroke="#0000ff" name="خالص" />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Tax Type Distribution */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          توزیع انواع مالیات
        </Typography>
        <Box sx={{ height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={taxTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="amount"
              >
                {taxTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042'][index]} />
                ))}
              </Pie>
              <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
            </PieChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="tax tabs">
            <Tab label="کدهای مالیاتی" />
            <Tab label="تراکنش‌های مالیاتی" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>کد</TableCell>
                  <TableCell>نام</TableCell>
                  <TableCell>نوع</TableCell>
                  <TableCell align="right">نرخ (%)</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell align="center">عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {taxCodes.map((taxCode) => (
                  <TableRow key={taxCode.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {taxCode.code}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {taxCode.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getTaxTypeLabel(taxCode.type)}
                        color={getTaxTypeColor(taxCode.type)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {taxCode.rate}%
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={taxCode.is_active ? 'فعال' : 'غیرفعال'}
                        color={taxCode.is_active ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="مشاهده جزئیات">
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleViewTaxCode(taxCode)}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="ویرایش">
                          <IconButton size="small" color="primary">
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                          <IconButton size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>تاریخ</TableCell>
                  <TableCell>مرجع</TableCell>
                  <TableCell>کد مالیاتی</TableCell>
                  <TableCell>نوع</TableCell>
                  <TableCell align="right">مبلغ مشمول</TableCell>
                  <TableCell align="right">مبلغ مالیات</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>تاریخ سررسید</TableCell>
                  <TableCell align="center">عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {taxTransactions.map((transaction) => (
                  <TableRow key={transaction.id} hover>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(transaction.transaction_date)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {transaction.reference}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {transaction.tax_code_name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.type === 'input' ? 'ورودی' : 'خروجی'}
                        color={transaction.type === 'input' ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(transaction.taxable_amount)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(transaction.tax_amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(transaction.status)}
                        color={getStatusColor(transaction.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(transaction.due_date)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="مشاهده">
                          <IconButton size="small" color="info">
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        {transaction.status === 'pending' && (
                          <Tooltip title="پرداخت">
                            <IconButton size="small" color="success">
                              <PaymentIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="ویرایش">
                          <IconButton size="small" color="primary">
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                          <IconButton size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>

      {/* Tax Code Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6">
            جزئیات کد مالیاتی: {selectedTaxCode?.name}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedTaxCode && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    کد
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedTaxCode.code}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    نام
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedTaxCode.name}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    نوع
                  </Typography>
                  <Chip
                    label={getTaxTypeLabel(selectedTaxCode.type)}
                    color={getTaxTypeColor(selectedTaxCode.type)}
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    نرخ
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    {selectedTaxCode.rate}%
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    توضیحات
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedTaxCode.description || 'توضیحی ثبت نشده'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    وضعیت
                  </Typography>
                  <Chip
                    label={selectedTaxCode.is_active ? 'فعال' : 'غیرفعال'}
                    color={selectedTaxCode.is_active ? 'success' : 'default'}
                    sx={{ mb: 2 }}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            بستن
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}; 