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
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
} from '@mui/material';
import {
  ShoppingCart,
  LocalShipping,
  CheckCircle,
  Cancel,
  Pending,
  Edit,
  Add,
  Visibility,
  Print,
  Email,
  Phone,
  LocationOn,
  Payment,
  Inventory,
} from '@mui/icons-material';

const mockOrders = [
  {
    id: 'ORD-001',
    customerName: 'علی احمدی',
    customerEmail: 'ali.ahmadi@example.com',
    customerPhone: '09123456789',
    customerAddress: 'تهران، خیابان ولیعصر، پلاک 123',
    orderDate: '1402/11/15',
    deliveryDate: '1402/11/20',
    status: 'processing',
    paymentStatus: 'paid',
    paymentMethod: 'online',
    totalAmount: 50000000,
    items: [
      {
        productId: 'PROD-001',
        productName: 'لپ‌تاپ Dell XPS 13',
        quantity: 1,
        unitPrice: 45000000,
        totalPrice: 45000000,
      },
      {
        productId: 'PROD-002',
        productName: 'ماوس بی‌سیم Logitech',
        quantity: 2,
        unitPrice: 2500000,
        totalPrice: 5000000,
      },
    ],
    shippingCost: 0,
    taxAmount: 4500000,
    discountAmount: 2000000,
    notes: 'تحویل در محل کار',
    trackingNumber: 'TRK-123456789',
    orderHistory: [
      { date: '1402/11/15 10:30', status: 'سفارش ثبت شد', user: 'سیستم' },
      { date: '1402/11/15 11:00', status: 'پرداخت تأیید شد', user: 'مدیر مالی' },
      { date: '1402/11/15 14:30', status: 'در حال پردازش', user: 'مدیر انبار' },
    ],
  },
  {
    id: 'ORD-002',
    customerName: 'فاطمه محمدی',
    customerEmail: 'fateme.mohammadi@example.com',
    customerPhone: '09187654321',
    customerAddress: 'اصفهان، خیابان چهارباغ، پلاک 456',
    orderDate: '1402/11/14',
    deliveryDate: '1402/11/18',
    status: 'pending',
    paymentStatus: 'pending',
    paymentMethod: 'bank_transfer',
    totalAmount: 400000,
    items: [
      {
        productId: 'PROD-003',
        productName: 'کیف چرمی مردانه',
        quantity: 1,
        unitPrice: 400000,
        totalPrice: 400000,
      },
    ],
    shippingCost: 50000,
    taxAmount: 36000,
    discountAmount: 0,
    notes: '',
    trackingNumber: '',
    orderHistory: [
      { date: '1402/11/14 16:45', status: 'سفارش ثبت شد', user: 'سیستم' },
    ],
  },
  {
    id: 'ORD-003',
    customerName: 'محمد رضایی',
    customerEmail: 'mohammad.rezaei@example.com',
    customerPhone: '09111111111',
    customerAddress: 'مشهد، خیابان امام رضا، پلاک 789',
    orderDate: '1402/11/13',
    deliveryDate: '1402/11/17',
    status: 'completed',
    paymentStatus: 'paid',
    paymentMethod: 'cash_on_delivery',
    totalAmount: 30000000,
    items: [
      {
        productId: 'PROD-004',
        productName: 'ساعت هوشمند Apple Watch',
        quantity: 1,
        unitPrice: 30000000,
        totalPrice: 30000000,
      },
    ],
    shippingCost: 0,
    taxAmount: 2700000,
    discountAmount: 1000000,
    notes: 'تحویل در منزل',
    trackingNumber: 'TRK-987654321',
    orderHistory: [
      { date: '1402/11/13 09:15', status: 'سفارش ثبت شد', user: 'سیستم' },
      { date: '1402/11/13 10:00', status: 'پرداخت تأیید شد', user: 'مدیر مالی' },
      { date: '1402/11/13 11:30', status: 'در حال پردازش', user: 'مدیر انبار' },
      { date: '1402/11/13 14:00', status: 'آماده ارسال', user: 'مدیر انبار' },
      { date: '1402/11/13 15:30', status: 'ارسال شد', user: 'پیک' },
      { date: '1402/11/17 10:00', status: 'تحویل شد', user: 'پیک' },
    ],
  },
];

const orderStatuses = [
  { value: 'pending', label: 'در انتظار', color: 'warning' },
  { value: 'processing', label: 'در حال پردازش', color: 'info' },
  { value: 'shipped', label: 'ارسال شده', color: 'primary' },
  { value: 'delivered', label: 'تحویل شده', color: 'success' },
  { value: 'cancelled', label: 'لغو شده', color: 'error' },
];

const paymentStatuses = [
  { value: 'pending', label: 'در انتظار', color: 'warning' },
  { value: 'paid', label: 'پرداخت شده', color: 'success' },
  { value: 'failed', label: 'ناموفق', color: 'error' },
  { value: 'refunded', label: 'بازگشت', color: 'info' },
];

const paymentMethods = [
  { value: 'online', label: 'آنلاین', color: 'primary' },
  { value: 'bank_transfer', label: 'انتقال بانکی', color: 'info' },
  { value: 'cash_on_delivery', label: 'پرداخت در محل', color: 'warning' },
  { value: 'check', label: 'چک', color: 'secondary' },
];

const orderSteps = [
  'ثبت سفارش',
  'تأیید پرداخت',
  'پردازش',
  'آماده ارسال',
  'ارسال',
  'تحویل',
];

export const OrderManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [newOrder, setNewOrder] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    items: '',
    notes: '',
  });

  const handleAddOrder = () => {
    setSelectedOrder(null);
    setOpenDialog(true);
  };

  const handleEditOrder = (order: any) => {
    setSelectedOrder(order);
    setNewOrder({
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      customerAddress: order.customerAddress,
      items: '',
      notes: order.notes,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedOrder(null);
    setNewOrder({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      customerAddress: '',
      items: '',
      notes: '',
    });
  };

  const handleSaveOrder = () => {
    // در اینجا سفارش ذخیره می‌شود
    handleCloseDialog();
  };

  const getStatusColor = (status: string) => {
    const orderStatus = orderStatuses.find(s => s.value === status);
    return orderStatus ? orderStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const orderStatus = orderStatuses.find(s => s.value === status);
    return orderStatus ? orderStatus.label : 'نامشخص';
  };

  const getPaymentStatusColor = (status: string) => {
    const paymentStatus = paymentStatuses.find(s => s.value === status);
    return paymentStatus ? paymentStatus.color : 'default';
  };

  const getPaymentStatusText = (status: string) => {
    const paymentStatus = paymentStatuses.find(s => s.value === status);
    return paymentStatus ? paymentStatus.label : 'نامشخص';
  };

  const getPaymentMethodText = (method: string) => {
    const paymentMethod = paymentMethods.find(m => m.value === method);
    return paymentMethod ? paymentMethod.label : 'نامشخص';
  };

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'pending':
        return 0;
      case 'processing':
        return 2;
      case 'shipped':
        return 4;
      case 'delivered':
        return 5;
      default:
        return 0;
    }
  };

  const totalOrders = mockOrders.length;
  const pendingOrders = mockOrders.filter(o => o.status === 'pending').length;
  const processingOrders = mockOrders.filter(o => o.status === 'processing').length;
  const completedOrders = mockOrders.filter(o => o.status === 'delivered').length;
  const totalRevenue = mockOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          مدیریت سفارشات
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Print />}
          >
            چاپ گزارش
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddOrder}
          >
            سفارش جدید
          </Button>
        </Box>
      </Box>

      {/* خلاصه آمار */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="primary" gutterBottom>
              {totalOrders}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کل سفارشات
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="warning.main" gutterBottom>
              {pendingOrders}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              در انتظار
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="info.main" gutterBottom>
              {processingOrders}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              در حال پردازش
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="success.main" gutterBottom>
              {totalRevenue.toLocaleString()} تومان
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کل درآمد
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* هشدار سفارشات در انتظار */}
      {pendingOrders > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {pendingOrders} سفارش در انتظار پردازش وجود دارد.
        </Alert>
      )}

      {/* لیست سفارشات */}
      {mockOrders.map((order) => (
        <Accordion key={order.id} sx={{ mb: 2 }}>
          <AccordionSummary expandIcon={<Visibility />}>
            <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
              <Box>
                <Typography variant="h6">{order.id}</Typography>
                <Typography variant="body2" color="textSecondary">
                  {order.customerName} • {order.orderDate}
                </Typography>
              </Box>
              <Box display="flex" gap={1} alignItems="center">
                <Chip
                  label={order.totalAmount.toLocaleString() + ' تومان'}
                  color="success"
                  size="small"
                />
                <Chip
                  label={getStatusText(order.status)}
                  color={getStatusColor(order.status) as any}
                  size="small"
                />
                <Chip
                  label={getPaymentStatusText(order.paymentStatus)}
                  color={getPaymentStatusColor(order.paymentStatus) as any}
                  size="small"
                />
              </Box>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                {/* روند سفارش */}
                <Typography variant="subtitle2" gutterBottom>
                  روند سفارش:
                </Typography>
                <Stepper activeStep={getStepIndex(order.status)} orientation="horizontal" sx={{ mb: 3 }}>
                  {orderSteps.map((step, index) => (
                    <Step key={step}>
                      <StepLabel>{step}</StepLabel>
                    </Step>
                  ))}
                </Stepper>

                {/* محصولات سفارش */}
                <Typography variant="subtitle2" gutterBottom>
                  محصولات سفارش:
                </Typography>
                <TableContainer component={Paper} sx={{ mb: 3 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>محصول</TableCell>
                        <TableCell align="right">تعداد</TableCell>
                        <TableCell align="right">قیمت واحد</TableCell>
                        <TableCell align="right">قیمت کل</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {order.items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.productName}</TableCell>
                          <TableCell align="right">{item.quantity}</TableCell>
                          <TableCell align="right">{item.unitPrice.toLocaleString()} تومان</TableCell>
                          <TableCell align="right">{item.totalPrice.toLocaleString()} تومان</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* تاریخچه سفارش */}
                <Typography variant="subtitle2" gutterBottom>
                  تاریخچه سفارش:
                </Typography>
                <Box display="flex" flexDirection="column" gap={1}>
                  {order.orderHistory.map((history, index) => (
                    <Box
                      key={index}
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      p={1}
                      bgcolor="grey.50"
                      borderRadius={1}
                    >
                      <Typography variant="body2">{history.status}</Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="caption" color="textSecondary">
                          {history.date}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {history.user}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    اطلاعات مشتری
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={1} sx={{ mb: 2 }}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Phone fontSize="small" />
                      <Typography variant="body2">{order.customerPhone}</Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Email fontSize="small" />
                      <Typography variant="body2">{order.customerEmail}</Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <LocationOn fontSize="small" />
                      <Typography variant="body2">{order.customerAddress}</Typography>
                    </Box>
                  </Box>

                  <Typography variant="subtitle2" gutterBottom>
                    جزئیات پرداخت
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={1} sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2">روش پرداخت:</Typography>
                      <Typography variant="body2">{getPaymentMethodText(order.paymentMethod)}</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2">هزینه ارسال:</Typography>
                      <Typography variant="body2">{order.shippingCost.toLocaleString()} تومان</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2">مالیات:</Typography>
                      <Typography variant="body2">{order.taxAmount.toLocaleString()} تومان</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2">تخفیف:</Typography>
                      <Typography variant="body2" color="success.main">
                        -{order.discountAmount.toLocaleString()} تومان
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" fontWeight="bold">مجموع:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {order.totalAmount.toLocaleString()} تومان
                      </Typography>
                    </Box>
                  </Box>

                  {order.trackingNumber && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        شماره پیگیری:
                      </Typography>
                      <Chip label={order.trackingNumber} variant="outlined" />
                    </Box>
                  )}

                  <Box sx={{ mt: 2 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      onClick={() => handleEditOrder(order)}
                    >
                      ویرایش سفارش
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}

      {/* Dialog برای اضافه/ویرایش سفارش */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedOrder ? 'ویرایش سفارش' : 'افزودن سفارش جدید'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="نام مشتری"
                value={newOrder.customerName}
                onChange={(e) => setNewOrder({ ...newOrder, customerName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ایمیل مشتری"
                type="email"
                value={newOrder.customerEmail}
                onChange={(e) => setNewOrder({ ...newOrder, customerEmail: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="شماره تماس"
                value={newOrder.customerPhone}
                onChange={(e) => setNewOrder({ ...newOrder, customerPhone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="آدرس"
                value={newOrder.customerAddress}
                onChange={(e) => setNewOrder({ ...newOrder, customerAddress: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="محصولات (با کاما جدا کنید)"
                value={newOrder.items}
                onChange={(e) => setNewOrder({ ...newOrder, items: e.target.value })}
                placeholder="مثال: لپ‌تاپ Dell XPS 13, ماوس بی‌سیم Logitech"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="یادداشت"
                multiline
                rows={3}
                value={newOrder.notes}
                onChange={(e) => setNewOrder({ ...newOrder, notes: e.target.value })}
                placeholder="توضیحات سفارش..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>انصراف</Button>
          <Button onClick={handleSaveOrder} variant="contained">
            {selectedOrder ? 'ویرایش' : 'ثبت'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}; 