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
  LinearProgress,
  Divider,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Budget, BudgetLine } from '../../../types/accounting';
import { accountingApi } from '../../../api/accounting';

export const BudgetManagement: React.FC = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [budgetLines, setBudgetLines] = useState<BudgetLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [budgetData, setBudgetData] = useState<any[]>([]);
  const [varianceData, setVarianceData] = useState<any[]>([]);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      const response = await accountingApi.budgets.getAll({ limit: 100 });
      setBudgets(response.data);
      
      // Mock data for charts
      setBudgetData([
        { month: 'فروردین', budget: 1500000, actual: 1400000, variance: -100000 },
        { month: 'اردیبهشت', budget: 1600000, actual: 1650000, variance: 50000 },
        { month: 'خرداد', budget: 1400000, actual: 1350000, variance: -50000 },
        { month: 'تیر', budget: 1700000, actual: 1750000, variance: 50000 },
        { month: 'مرداد', budget: 1500000, actual: 1450000, variance: -50000 },
        { month: 'شهریور', budget: 1600000, actual: 1700000, variance: 100000 },
      ]);

      setVarianceData([
        { category: 'هزینه‌های عملیاتی', budget: 800000, actual: 750000, variance: -50000 },
        { category: 'هزینه‌های اداری', budget: 400000, actual: 420000, variance: 20000 },
        { category: 'هزینه‌های فروش', budget: 300000, actual: 280000, variance: -20000 },
        { category: 'هزینه‌های مالی', budget: 100000, actual: 95000, variance: -5000 },
      ]);
    } catch (error) {
      console.error('Error loading budgets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBudgets();
  }, []);

  const handleViewBudget = async (budget: Budget) => {
    try {
      const linesResponse = await accountingApi.budgets.getLines(budget.id);
      setBudgetLines(linesResponse.data);
      setSelectedBudget(budget);
      setDialogOpen(true);
    } catch (error) {
      console.error('Error loading budget lines:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getVarianceColor = (variance: number) => {
    if (variance < 0) return 'error';
    if (variance > 0) return 'warning';
    return 'success';
  };

  const getVarianceIcon = (variance: number) => {
    if (variance < 0) return <TrendingDownIcon />;
    if (variance > 0) return <TrendingUpIcon />;
    return null;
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
          مدیریت بودجه
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="بارگذاری مجدد">
            <IconButton onClick={loadBudgets} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button variant="contained" startIcon={<AddIcon />}>
            افزودن بودجه جدید
          </Button>
        </Box>
      </Box>

      {/* Budget Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AccountBalanceIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {budgets.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل بودجه‌ها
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
                    {budgets.filter(b => b.status === 'active').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    بودجه‌های فعال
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
                <TrendingDownIcon sx={{ fontSize: 32, color: 'warning.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {budgets.filter(b => b.status === 'approved').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    بودجه‌های تأیید شده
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
                <AccountBalanceIcon sx={{ fontSize: 32, color: 'info.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(budgets.reduce((sum, b) => sum + b.total_budget, 0))}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل بودجه
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
      </Grid>

      {/* Budget vs Actual Chart */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          مقایسه بودجه و عملکرد واقعی
        </Typography>
        <Box sx={{ height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={budgetData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Line type="monotone" dataKey="budget" stroke="#8884d8" name="بودجه" />
              <Line type="monotone" dataKey="actual" stroke="#82ca9d" name="عملکرد واقعی" />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Variance Analysis */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          تحلیل انحراف بودجه
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>دسته‌بندی</TableCell>
                <TableCell align="right">بودجه</TableCell>
                <TableCell align="right">عملکرد واقعی</TableCell>
                <TableCell align="right">انحراف</TableCell>
                <TableCell align="right">درصد انحراف</TableCell>
                <TableCell>وضعیت</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {varianceData.map((row) => (
                <TableRow key={row.category}>
                  <TableCell>{row.category}</TableCell>
                  <TableCell align="right">{formatCurrency(row.budget)}</TableCell>
                  <TableCell align="right">{formatCurrency(row.actual)}</TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getVarianceIcon(row.variance)}
                      <Typography
                        color={getVarianceColor(row.variance)}
                        fontFamily="monospace"
                      >
                        {formatCurrency(row.variance)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    {formatPercentage((row.variance / row.budget) * 100)}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.variance < 0 ? 'کمتر از بودجه' : row.variance > 0 ? 'بیشتر از بودجه' : 'مطابق بودجه'}
                      color={getVarianceColor(row.variance)}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Budget List */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          لیست بودجه‌ها
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>نام بودجه</TableCell>
                <TableCell>سال مالی</TableCell>
                <TableCell align="right">کل بودجه</TableCell>
                <TableCell align="right">عملکرد واقعی</TableCell>
                <TableCell align="right">انحراف</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell align="center">عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {budgets.map((budget) => (
                <TableRow key={budget.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {budget.name}
                    </Typography>
                  </TableCell>
                  <TableCell>{budget.fiscal_year}</TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontFamily="monospace">
                      {formatCurrency(budget.total_budget)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontFamily="monospace">
                      {formatCurrency(budget.actual_amount)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getVarianceIcon(budget.variance)}
                      <Typography
                        color={getVarianceColor(budget.variance)}
                        fontFamily="monospace"
                      >
                        {formatCurrency(budget.variance)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={budget.status === 'active' ? 'فعال' : budget.status === 'approved' ? 'تأیید شده' : 'پیش‌نویس'}
                      color={budget.status === 'active' ? 'success' : budget.status === 'approved' ? 'primary' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      <Tooltip title="مشاهده جزئیات">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => handleViewBudget(budget)}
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
      </Paper>

      {/* Budget Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6">
            جزئیات بودجه: {selectedBudget?.name}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedBudget && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    سال مالی
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedBudget.fiscal_year}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    وضعیت
                  </Typography>
                  <Chip
                    label={selectedBudget.status === 'active' ? 'فعال' : 'تأیید شده'}
                    color={selectedBudget.status === 'active' ? 'success' : 'primary'}
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    کل بودجه
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    {formatCurrency(selectedBudget.total_budget)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    عملکرد واقعی
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    {formatCurrency(selectedBudget.actual_amount)}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" sx={{ mb: 2 }}>
                ردیف‌های بودجه
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>حساب</TableCell>
                      <TableCell align="right">بودجه</TableCell>
                      <TableCell align="right">عملکرد واقعی</TableCell>
                      <TableCell align="right">انحراف</TableCell>
                      <TableCell align="right">درصد انحراف</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {budgetLines.map((line) => (
                      <TableRow key={line.id}>
                        <TableCell>{line.account_name}</TableCell>
                        <TableCell align="right">{formatCurrency(line.budget_amount)}</TableCell>
                        <TableCell align="right">{formatCurrency(line.actual_amount)}</TableCell>
                        <TableCell align="right">
                          <Typography
                            color={getVarianceColor(line.variance)}
                            fontFamily="monospace"
                          >
                            {formatCurrency(line.variance)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {formatPercentage(line.variance_percentage)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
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