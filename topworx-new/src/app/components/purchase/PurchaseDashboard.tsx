import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { usePurchaseOrders, usePurchaseRequests, usePurchaseInvoices, useSuppliers } from '../../../api/procurement';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export const PurchaseDashboard: React.FC = () => {
  const { data: orders = [] } = usePurchaseOrders();
  const { data: requests = [] } = usePurchaseRequests();
  const { data: invoices = [] } = usePurchaseInvoices();
  const { data: suppliers = [] } = useSuppliers();

  // محاسبه آمار
  const totalOrders = orders.length;
  const totalRequests = requests.length;
  const totalInvoices = invoices.length;
  const totalSuppliers = suppliers.length;

  const completedOrders = orders.filter(o => o.status === 'دریافت شده').length;
  const pendingOrders = orders.filter(o => o.status === 'در انتظار تأیید').length;
  const approvedRequests = requests.filter(r => r.status === 'تأیید شده').length;
  const paidInvoices = invoices.filter(i => i.status === 'پرداخت شده').length;

  const orderCompletionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;
  const requestApprovalRate = totalRequests > 0 ? (approvedRequests / totalRequests) * 100 : 0;
  const invoicePaymentRate = totalInvoices > 0 ? (paidInvoices / totalInvoices) * 100 : 0;

  // داده‌های نمودار وضعیت سفارشات
  const orderStatusData = [
    { name: 'در انتظار تأیید', value: orders.filter(o => o.status === 'در انتظار تأیید').length },
    { name: 'تأیید شده', value: orders.filter(o => o.status === 'تأیید شده').length },
    { name: 'ارسال شده', value: orders.filter(o => o.status === 'ارسال شده').length },
    { name: 'دریافت شده', value: orders.filter(o => o.status === 'دریافت شده').length },
    { name: 'لغو شده', value: orders.filter(o => o.status === 'لغو شده').length }
  ];

  // داده‌های نمودار وضعیت درخواست‌ها
  const requestStatusData = [
    { name: 'در انتظار بررسی', value: requests.filter(r => r.status === 'در انتظار بررسی').length },
    { name: 'تأیید شده', value: requests.filter(r => r.status === 'تأیید شده').length },
    { name: 'رد شده', value: requests.filter(r => r.status === 'رد شده').length },
    { name: 'در حال خرید', value: requests.filter(r => r.status === 'در حال خرید').length },
    { name: 'تکمیل شده', value: requests.filter(r => r.status === 'تکمیل شده').length }
  ];

  // داده‌های نمودار وضعیت فاکتورها
  const invoiceStatusData = [
    { name: 'در انتظار پرداخت', value: invoices.filter(i => i.status === 'در انتظار پرداخت').length },
    { name: 'پرداخت شده', value: invoices.filter(i => i.status === 'پرداخت شده').length },
    { name: 'تأخیر', value: invoices.filter(i => i.status === 'تأخیر').length }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        داشبورد تدارکات و خرید
      </Typography>

      {/* کارت‌های آمار */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                کل سفارشات
              </Typography>
              <Typography variant="h4">
                {totalOrders}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  نرخ تکمیل: {orderCompletionRate.toFixed(1)}%
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={orderCompletionRate} 
                  sx={{ mt: 1 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                کل درخواست‌ها
              </Typography>
              <Typography variant="h4">
                {totalRequests}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  نرخ تأیید: {requestApprovalRate.toFixed(1)}%
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={requestApprovalRate} 
                  sx={{ mt: 1 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                کل فاکتورها
              </Typography>
              <Typography variant="h4">
                {totalInvoices}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  نرخ پرداخت: {invoicePaymentRate.toFixed(1)}%
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={invoicePaymentRate} 
                  sx={{ mt: 1 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                کل تأمین‌کنندگان
              </Typography>
              <Typography variant="h4">
                {totalSuppliers}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  فعال: {suppliers.filter(s => s.status === 'فعال').length}
                </Typography>
                <Chip 
                  label="فعال" 
                  color="success" 
                  size="small" 
                  sx={{ mt: 1 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* نمودارها */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                وضعیت سفارشات
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                وضعیت درخواست‌ها
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={requestStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {requestStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                وضعیت فاکتورها
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={invoiceStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {invoiceStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}; 