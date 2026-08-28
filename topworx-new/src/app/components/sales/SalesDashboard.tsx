import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Chip,
  IconButton,
  LinearProgress,
  Alert,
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
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People,
  AttachMoney,
  ShoppingCart,
  Star,
  Timeline,
  PieChart,
  BarChart,
  ShowChart,
  FilterList,
  Refresh,
  Add,
} from '@mui/icons-material';

const mockSalesData = {
  totalRevenue: 1250000000,
  monthlyRevenue: 85000000,
  totalOrders: 1250,
  pendingOrders: 45,
  conversionRate: 23.5,
  averageOrderValue: 1000000,
  topProducts: [
    { name: 'لپ‌تاپ Dell XPS 13', sales: 25, revenue: 125000000 },
    { name: 'ماوس بی‌سیم Logitech', sales: 120, revenue: 48000000 },
    { name: 'کیف چرمی مردانه', sales: 85, revenue: 42500000 },
    { name: 'ساعت هوشمند Apple Watch', sales: 30, revenue: 90000000 },
  ],
  salesByRegion: [
    { region: 'تهران', sales: 450000000, percentage: 36 },
    { region: 'اصفهان', sales: 300000000, percentage: 24 },
    { region: 'مشهد', sales: 250000000, percentage: 20 },
    { region: 'شیراز', sales: 150000000, percentage: 12 },
    { region: 'سایر', sales: 100000000, percentage: 8 },
  ],
  salesByCategory: [
    { category: 'الکترونیک', sales: 600000000, percentage: 48 },
    { category: 'لوازم جانبی', sales: 300000000, percentage: 24 },
    { category: 'پوشاک', sales: 200000000, percentage: 16 },
    { category: 'سایر', sales: 150000000, percentage: 12 },
  ],
  recentOrders: [
    {
      id: 'ORD-001',
      customer: 'علی احمدی',
      product: 'لپ‌تاپ Dell XPS 13',
      amount: 50000000,
      status: 'completed',
      date: '1402/11/15',
    },
    {
      id: 'ORD-002',
      customer: 'فاطمه محمدی',
      product: 'ماوس بی‌سیم Logitech',
      amount: 400000,
      status: 'pending',
      date: '1402/11/14',
    },
    {
      id: 'ORD-003',
      customer: 'محمد رضایی',
      product: 'ساعت هوشمند Apple Watch',
      amount: 30000000,
      status: 'processing',
      date: '1402/11/13',
    },
  ],
  salesTrend: [
    { month: 'مهر', revenue: 75000000 },
    { month: 'آبان', revenue: 82000000 },
    { month: 'آذر', revenue: 78000000 },
    { month: 'دی', revenue: 85000000 },
    { month: 'بهمن', revenue: 92000000 },
    { month: 'اسفند', revenue: 88000000 },
  ],
};

const orderStatuses = [
  { value: 'pending', label: 'در انتظار', color: 'warning' },
  { value: 'processing', label: 'در حال پردازش', color: 'info' },
  { value: 'completed', label: 'تکمیل شده', color: 'success' },
  { value: 'cancelled', label: 'لغو شده', color: 'error' },
];

export const SalesDashboard: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [openDialog, setOpenDialog] = useState(false);

  const getStatusColor = (status: string) => {
    const orderStatus = orderStatuses.find(s => s.value === status);
    return orderStatus ? orderStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const orderStatus = orderStatuses.find(s => s.value === status);
    return orderStatus ? orderStatus.label : 'نامشخص';
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString() + ' تومان';
  };

  const formatPercentage = (value: number) => {
    return value.toFixed(1) + '%';
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          داشبورد فروش
        </Typography>
        <Box display="flex" gap={1}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>دوره</InputLabel>
            <Select
              value={selectedPeriod}
              label="دوره"
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              <MenuItem value="week">هفته</MenuItem>
              <MenuItem value="month">ماه</MenuItem>
              <MenuItem value="quarter">فصل</MenuItem>
              <MenuItem value="year">سال</MenuItem>
            </Select>
          </FormControl>
          <IconButton>
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="primary">
                    {formatCurrency(mockSalesData.totalRevenue)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    کل درآمد
                  </Typography>
                </Box>
                <AttachMoney sx={{ fontSize: 40, color: 'primary.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUp color="success" sx={{ mr: 0.5 }} />
                <Typography variant="body2" color="success.main">
                  +12.5% نسبت به ماه قبل
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="success.main">
                    {mockSalesData.totalOrders}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    کل سفارشات
                  </Typography>
                </Box>
                <ShoppingCart sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUp color="success" sx={{ mr: 0.5 }} />
                <Typography variant="body2" color="success.main">
                  +8.3% نسبت به ماه قبل
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="info.main">
                    {formatPercentage(mockSalesData.conversionRate)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    نرخ تبدیل
                  </Typography>
                </Box>
                <Star sx={{ fontSize: 40, color: 'info.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUp color="success" sx={{ mr: 0.5 }} />
                <Typography variant="body2" color="success.main">
                  +2.1% نسبت به ماه قبل
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="warning.main">
                    {formatCurrency(mockSalesData.averageOrderValue)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    میانگین سفارش
                  </Typography>
                </Box>
                <People sx={{ fontSize: 40, color: 'warning.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUp color="success" sx={{ mr: 0.5 }} />
                <Typography variant="body2" color="success.main">
                  +5.7% نسبت به ماه قبل
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Sales Trend Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                  روند فروش
                </Typography>
                <IconButton size="small">
                  <ShowChart />
                </IconButton>
              </Box>
              <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="body2" color="textSecondary">
                  نمودار روند فروش در 6 ماه گذشته
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Sales by Region */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                فروش بر اساس منطقه
              </Typography>
              <Box>
                {mockSalesData.salesByRegion.map((region, index) => (
                  <Box key={index} sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">{region.region}</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {formatCurrency(region.sales)}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={region.percentage}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="textSecondary">
                      {formatPercentage(region.percentage)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Products and Recent Orders */}
      <Grid container spacing={3}>
        {/* Top Products */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                  محصولات پرفروش
                </Typography>
                <Button size="small" startIcon={<Add />}>
                  مشاهده همه
                </Button>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>محصول</TableCell>
                      <TableCell align="right">فروش</TableCell>
                      <TableCell align="right">درآمد</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {mockSalesData.topProducts.map((product, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {product.name}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip label={product.sales} size="small" color="primary" />
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="success.main">
                            {formatCurrency(product.revenue)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Orders */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                  سفارشات اخیر
                </Typography>
                <Button size="small" startIcon={<Add />}>
                  مشاهده همه
                </Button>
              </Box>
              <Box>
                {mockSalesData.recentOrders.map((order, index) => (
                  <Box
                    key={index}
                    sx={{
                      p: 2,
                      mb: 1,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                    }}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2" fontWeight="bold">
                        {order.id}
                      </Typography>
                      <Chip
                        label={getStatusText(order.status)}
                        color={getStatusColor(order.status) as any}
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" color="textSecondary" mb={1}>
                      {order.customer} - {order.product}
                    </Typography>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2" color="success.main" fontWeight="bold">
                        {formatCurrency(order.amount)}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {order.date}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Performance Alerts */}
      {mockSalesData.pendingOrders > 0 && (
        <Alert severity="warning" sx={{ mt: 3 }}>
          {mockSalesData.pendingOrders} سفارش در انتظار پردازش وجود دارد.
        </Alert>
      )}
    </Box>
  );
}; 