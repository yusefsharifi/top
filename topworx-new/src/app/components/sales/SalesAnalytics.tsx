import React, { useState } from 'react';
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Rating,
  Badge,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import {
  Analytics,
  TrendingUp,
  TrendingDown,
  Assessment,
  FilterList,
  Refresh,
  Add,
  ExpandMore,
  Star,
  BugReport,
  Security,
  Speed,
  Visibility,
  Print,
  Email,
  Download,
  CalendarToday,
  LocationOn,
  People,
  AttachMoney,
} from '@mui/icons-material';

const mockAnalytics = {
  totalSales: 1250000000,
  monthlyGrowth: 12.5,
  conversionRate: 8.7,
  averageOrderValue: 25000000,
  customerLifetimeValue: 450000000,
  repeatCustomerRate: 35.2,
  topRegions: [
    { name: 'تهران', sales: 450000000, growth: 15.2, customers: 1250, orders: 1800 },
    { name: 'اصفهان', sales: 300000000, growth: 8.7, customers: 850, orders: 1200 },
    { name: 'مشهد', sales: 250000000, growth: 22.1, customers: 720, orders: 950 },
    { name: 'شیراز', sales: 180000000, growth: 5.3, customers: 520, orders: 680 },
    { name: 'تبریز', sales: 120000000, growth: 18.9, customers: 380, orders: 450 },
  ],
  topProducts: [
    { name: 'لپ‌تاپ Dell XPS 13', sales: 25, revenue: 125000000, growth: 12.5, margin: 28.5 },
    { name: 'ماوس بی‌سیم Logitech', sales: 120, revenue: 48000000, growth: 8.2, margin: 35.2 },
    { name: 'کیف چرمی مردانه', sales: 78, revenue: 31200000, growth: 15.8, margin: 42.1 },
    { name: 'ساعت هوشمند Apple Watch', sales: 15, revenue: 450000000, growth: 25.3, margin: 32.8 },
    { name: 'هدفون Sony WH-1000XM4', sales: 45, revenue: 135000000, growth: 18.7, margin: 38.9 },
  ],
  salesByMonth: [
    { month: 'مهر', sales: 850000000, orders: 340, customers: 280 },
    { month: 'آبان', sales: 920000000, orders: 368, customers: 310 },
    { month: 'آذر', sales: 980000000, orders: 392, customers: 335 },
    { month: 'دی', sales: 1050000000, orders: 420, customers: 360 },
    { month: 'بهمن', sales: 1120000000, orders: 448, customers: 385 },
    { month: 'اسفند', sales: 1250000000, orders: 500, customers: 420 },
  ],
  customerSegments: [
    { segment: 'VIP', count: 150, revenue: 450000000, percentage: 36 },
    { segment: 'عادی', count: 850, revenue: 600000000, percentage: 48 },
    { segment: 'جدید', count: 200, revenue: 200000000, percentage: 16 },
  ],
  salesChannels: [
    { channel: 'وب‌سایت', sales: 750000000, percentage: 60 },
    { channel: 'موبایل', sales: 375000000, percentage: 30 },
    { channel: 'فروشگاه فیزیکی', sales: 125000000, percentage: 10 },
  ],
  topSalespeople: [
    { name: 'علی احمدی', sales: 180000000, orders: 72, customers: 45, commission: 18000000 },
    { name: 'فاطمه محمدی', sales: 150000000, orders: 60, customers: 38, commission: 15000000 },
    { name: 'محمد رضایی', sales: 120000000, orders: 48, customers: 32, commission: 12000000 },
    { name: 'زهرا کریمی', sales: 100000000, orders: 40, customers: 28, commission: 10000000 },
    { name: 'حسین نوری', sales: 80000000, orders: 32, customers: 25, commission: 8000000 },
  ],
  salesForecast: [
    { month: 'فروردین', forecast: 1350000000, confidence: 85 },
    { month: 'اردیبهشت', forecast: 1420000000, confidence: 82 },
    { month: 'خرداد', forecast: 1480000000, confidence: 78 },
    { month: 'تیر', forecast: 1550000000, confidence: 75 },
  ],
};

const timePeriods = [
  { value: 'week', label: 'هفته' },
  { value: 'month', label: 'ماه' },
  { value: 'quarter', label: 'فصل' },
  { value: 'year', label: 'سال' },
];

const chartTypes = [
  { value: 'line', label: 'خطی' },
  { value: 'bar', label: 'ستونی' },
  { value: 'pie', label: 'دایره‌ای' },
  { value: 'area', label: 'ناحیه‌ای' },
];

export const SalesAnalytics: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedChartType, setSelectedChartType] = useState('line');
  const [tabValue, setTabValue] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString() + ' تومان';
  };

  const formatPercentage = (value: number) => {
    return value.toFixed(1) + '%';
  };

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'success' : 'error';
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? <TrendingUp /> : <TrendingDown />;
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          تحلیل فروش
        </Typography>
        <Box display="flex" gap={1}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>دوره</InputLabel>
            <Select
              value={selectedPeriod}
              label="دوره"
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              {timePeriods.map((period) => (
                <MenuItem key={period.value} value={period.value}>
                  {period.value}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>نوع نمودار</InputLabel>
            <Select
              value={selectedChartType}
              label="نوع نمودار"
              onChange={(e) => setSelectedChartType(e.target.value)}
            >
              {chartTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <IconButton>
            <Refresh />
          </IconButton>
          <Button variant="outlined" startIcon={<Download />}>
            دانلود گزارش
          </Button>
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
                    {formatCurrency(mockAnalytics.totalSales)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    کل فروش
                  </Typography>
                </Box>
                <AttachMoney sx={{ fontSize: 40, color: 'primary.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                {getGrowthIcon(mockAnalytics.monthlyGrowth)}
                <Typography variant="body2" color={getGrowthColor(mockAnalytics.monthlyGrowth) + '.main'}>
                  +{mockAnalytics.monthlyGrowth}% نسبت به ماه قبل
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
                    {formatPercentage(mockAnalytics.conversionRate)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    نرخ تبدیل
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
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
                  <Typography variant="h4" fontWeight="bold" color="info.main">
                    {formatCurrency(mockAnalytics.averageOrderValue)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    متوسط سفارش
                  </Typography>
                </Box>
                <Assessment sx={{ fontSize: 40, color: 'info.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <Typography variant="body2" color="info.main">
                  +5.3% نسبت به ماه قبل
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
                    {formatPercentage(mockAnalytics.repeatCustomerRate)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    مشتریان بازگشتی
                  </Typography>
                </Box>
                <People sx={{ fontSize: 40, color: 'warning.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <Typography variant="body2" color="warning.main">
                  +1.8% نسبت به ماه قبل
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
                  <TrendingUp />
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

        {/* Sales by Channel */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                فروش بر اساس کانال
              </Typography>
              <Box>
                {mockAnalytics.salesChannels.map((channel, index) => (
                  <Box key={index} sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">{channel.channel}</Typography>
                      <Typography variant="body2" fontWeight="bold" color="primary">
                        {formatPercentage(channel.percentage)}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={channel.percentage}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="textSecondary">
                      {formatCurrency(channel.sales)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Detailed Analytics */}
      <Card>
        <CardContent>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab label="مناطق برتر" />
            <Tab label="محصولات پرفروش" />
            <Tab label="بازاریابان برتر" />
            <Tab label="پیش‌بینی" />
          </Tabs>

          <Box sx={{ mt: 2 }}>
            {tabValue === 0 && (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>منطقه</TableCell>
                      <TableCell align="right">فروش</TableCell>
                      <TableCell align="right">مشتریان</TableCell>
                      <TableCell align="right">سفارشات</TableCell>
                      <TableCell>رشد</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {mockAnalytics.topRegions.map((region, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <LocationOn fontSize="small" />
                            <Typography variant="body2" fontWeight="bold">
                              {region.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight="bold">
                            {formatCurrency(region.sales)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">{region.customers}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">{region.orders}</Typography>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            {getGrowthIcon(region.growth)}
                            <Typography variant="body2" color={getGrowthColor(region.growth) + '.main'}>
                              +{region.growth}%
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {tabValue === 1 && (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>محصول</TableCell>
                      <TableCell align="right">فروش</TableCell>
                      <TableCell align="right">درآمد</TableCell>
                      <TableCell>رشد</TableCell>
                      <TableCell>حاشیه</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {mockAnalytics.topProducts.map((product, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {product.name}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">{product.sales}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight="bold">
                            {formatCurrency(product.revenue)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            {getGrowthIcon(product.growth)}
                            <Typography variant="body2" color={getGrowthColor(product.growth) + '.main'}>
                              +{product.growth}%
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="success.main">
                            {formatPercentage(product.margin)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {tabValue === 2 && (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>بازاریاب</TableCell>
                      <TableCell align="right">فروش</TableCell>
                      <TableCell align="right">سفارشات</TableCell>
                      <TableCell align="right">مشتریان</TableCell>
                      <TableCell align="right">کمیسیون</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {mockAnalytics.topSalespeople.map((salesperson, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {salesperson.name}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight="bold">
                            {formatCurrency(salesperson.sales)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">{salesperson.orders}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">{salesperson.customers}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="success.main">
                            {formatCurrency(salesperson.commission)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {tabValue === 3 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="body2" color="textSecondary">
                      نمودار پیش‌بینی فروش
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="h6" gutterBottom>
                    پیش‌بینی ماهانه
                  </Typography>
                  {mockAnalytics.salesForecast.map((forecast, index) => (
                    <Box key={index} sx={{ mb: 2 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2">{forecast.month}</Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {formatCurrency(forecast.forecast)}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={forecast.confidence}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                      <Typography variant="caption" color="textSecondary">
                        اطمینان: {forecast.confidence}%
                      </Typography>
                    </Box>
                  ))}
                </Grid>
              </Grid>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Customer Segments */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          تحلیل مشتریان
        </Typography>
        <Grid container spacing={3}>
          {mockAnalytics.customerSegments.map((segment, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  {segment.segment}
                </Typography>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                  {segment.count}
                </Typography>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  مشتری
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={segment.percentage}
                  sx={{ height: 8, borderRadius: 4, mb: 1 }}
                />
                <Typography variant="body2" color="textSecondary">
                  {formatPercentage(segment.percentage)} از کل مشتریان
                </Typography>
                <Typography variant="body2" fontWeight="bold" sx={{ mt: 1 }}>
                  {formatCurrency(segment.revenue)} درآمد
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}; 