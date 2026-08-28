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
} from '@mui/material';
import { 
  Receipt, 
  AttachMoney, 
  Category, 
  CheckCircle,
  ExpandMore,
  Warning,
  Edit,
  Add,
  FileUpload,
  Calculate,
} from '@mui/icons-material';

const mockTaxes = [
  {
    id: 1,
    title: 'مالیات بر ارزش افزوده',
    type: 'vat',
    period: '1402/10',
    amount: 15000000,
    dueDate: '1402/11/15',
    status: 'paid',
    paidDate: '1402/11/10',
    description: 'مالیات بر ارزش افزوده دوره مهر 1402',
    receipt: 'vat-receipt-001.pdf',
    rate: 9,
    taxableAmount: 166666667,
    penalty: 0,
    interest: 0,
  },
  {
    id: 2,
    title: 'مالیات بر درآمد',
    type: 'income-tax',
    period: '1402',
    amount: 45000000,
    dueDate: '1403/03/15',
    status: 'pending',
    paidDate: '',
    description: 'مالیات بر درآمد سال 1402',
    receipt: '',
    rate: 25,
    taxableAmount: 180000000,
    penalty: 0,
    interest: 0,
  },
  {
    id: 3,
    title: 'عوارض شهرداری',
    type: 'municipal',
    period: '1402/11',
    amount: 8000000,
    dueDate: '1402/12/15',
    status: 'overdue',
    paidDate: '',
    description: 'عوارض شهرداری آبان 1402',
    receipt: '',
    rate: 3,
    taxableAmount: 266666667,
    penalty: 1200000,
    interest: 240000,
  },
  {
    id: 4,
    title: 'مالیات بر حقوق',
    type: 'payroll-tax',
    period: '1402/11',
    amount: 12000000,
    dueDate: '1402/12/05',
    status: 'paid',
    paidDate: '1402/12/01',
    description: 'مالیات بر حقوق کارکنان آبان 1402',
    receipt: 'payroll-tax-receipt-001.pdf',
    rate: 10,
    taxableAmount: 120000000,
    penalty: 0,
    interest: 0,
  },
];

const taxTypes = [
  { value: 'vat', label: 'مالیات بر ارزش افزوده', color: 'primary' },
  { value: 'income-tax', label: 'مالیات بر درآمد', color: 'secondary' },
  { value: 'payroll-tax', label: 'مالیات بر حقوق', color: 'info' },
  { value: 'municipal', label: 'عوارض شهرداری', color: 'warning' },
  { value: 'property-tax', label: 'مالیات بر دارایی', color: 'success' },
  { value: 'customs', label: 'عوارض گمرکی', color: 'error' },
];

const taxStatuses = [
  { value: 'pending', label: 'در انتظار پرداخت', color: 'warning' },
  { value: 'paid', label: 'پرداخت شده', color: 'success' },
  { value: 'overdue', label: 'معوق', color: 'error' },
  { value: 'partial', label: 'پرداخت جزئی', color: 'info' },
];

export const TaxManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTax, setSelectedTax] = useState<any>(null);
  const [newTax, setNewTax] = useState({
    title: '',
    type: '',
    period: '',
    amount: '',
    dueDate: '',
    description: '',
    rate: '',
    taxableAmount: '',
  });

  const handleAddTax = () => {
    setSelectedTax(null);
    setOpenDialog(true);
  };

  const handleEditTax = (tax: any) => {
    setSelectedTax(tax);
    setNewTax({
      title: tax.title,
      type: tax.type,
      period: tax.period,
      amount: tax.amount.toString(),
      dueDate: tax.dueDate,
      description: tax.description,
      rate: tax.rate.toString(),
      taxableAmount: tax.taxableAmount.toString(),
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedTax(null);
    setNewTax({
      title: '',
      type: '',
      period: '',
      amount: '',
      dueDate: '',
      description: '',
      rate: '',
      taxableAmount: '',
    });
  };

  const handleSaveTax = () => {
    // در اینجا مالیات ذخیره می‌شود
    handleCloseDialog();
  };

  const getTypeColor = (type: string) => {
    const taxType = taxTypes.find(t => t.value === type);
    return taxType ? taxType.color : 'default';
  };

  const getTypeText = (type: string) => {
    const taxType = taxTypes.find(t => t.value === type);
    return taxType ? taxType.label : 'نامشخص';
  };

  const getStatusColor = (status: string) => {
    const taxStatus = taxStatuses.find(s => s.value === status);
    return taxStatus ? taxStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const taxStatus = taxStatuses.find(s => s.value === status);
    return taxStatus ? taxStatus.label : 'نامشخص';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle color="success" />;
      case 'overdue':
        return <Warning color="error" />;
      case 'pending':
        return <Warning color="warning" />;
      case 'partial':
        return <Calculate color="info" />;
      default:
        return <Receipt color="action" />;
    }
  };

  const totalTaxes = mockTaxes.length;
  const paidTaxes = mockTaxes.filter(t => t.status === 'paid').length;
  const overdueTaxes = mockTaxes.filter(t => t.status === 'overdue').length;
  const totalAmount = mockTaxes.reduce((sum, t) => sum + t.amount, 0);
  const totalPenalty = mockTaxes.reduce((sum, t) => sum + t.penalty + t.interest, 0);

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <Receipt sx={{ mr: 1 }} />
            مدیریت مالیات و عوارض
          </Typography>
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<Calculate />}
            >
              محاسبه مالیات
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAddTax}
            >
              مالیات جدید
            </Button>
          </Box>
        </Box>

        {/* خلاصه آمار */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                {totalTaxes}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل مالیات‌ها
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {totalAmount.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل مبلغ مالیات
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error" gutterBottom>
                {overdueTaxes}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                مالیات معوق
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {totalPenalty.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                جریمه و بهره
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* هشدار مالیات معوق */}
        {overdueTaxes > 0 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {overdueTaxes} مالیات معوق وجود دارد که نیاز به پرداخت فوری دارد!
          </Alert>
        )}

        {/* لیست مالیات‌ها */}
        {mockTaxes.map((tax) => (
          <Accordion key={tax.id} sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <Box>
                  <Typography variant="h6">{tax.title}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    دوره: {tax.period} • نرخ: {tax.rate}%
                  </Typography>
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  <Chip
                    label={tax.amount.toLocaleString() + ' تومان'}
                    color="success"
                    size="small"
                  />
                  <Chip
                    label={getTypeText(tax.type)}
                    color={getTypeColor(tax.type) as any}
                    size="small"
                  />
                  <Box display="flex" alignItems="center" gap={1}>
                    {getStatusIcon(tax.status)}
                    <Chip
                      label={getStatusText(tax.status)}
                      color={getStatusColor(tax.status) as any}
                      size="small"
                    />
                  </Box>
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  {/* جزئیات مالیات */}
                  <Typography variant="subtitle2" gutterBottom>
                    توضیحات:
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {tax.description}
                  </Typography>

                  {/* محاسبات مالیات */}
                  <Typography variant="subtitle2" gutterBottom>
                    محاسبات مالیات:
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">مبلغ مشمول مالیات:</Typography>
                      <Typography variant="body2">{tax.taxableAmount.toLocaleString()} تومان</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">نرخ مالیات:</Typography>
                      <Typography variant="body2">{tax.rate}%</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">مبلغ مالیات:</Typography>
                      <Typography variant="body2" color="error">
                        {tax.amount.toLocaleString()} تومان
                      </Typography>
                    </Box>
                    {(tax.penalty > 0 || tax.interest > 0) && (
                      <>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="body2">جریمه:</Typography>
                          <Typography variant="body2" color="error">
                            {tax.penalty.toLocaleString()} تومان
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="body2">بهره:</Typography>
                          <Typography variant="body2" color="error">
                            {tax.interest.toLocaleString()} تومان
                          </Typography>
                        </Box>
                      </>
                    )}
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2" fontWeight="bold">مجموع قابل پرداخت:</Typography>
                      <Typography variant="body2" fontWeight="bold" color="error">
                        {(tax.amount + tax.penalty + tax.interest).toLocaleString()} تومان
                      </Typography>
                    </Box>
                  </Box>

                  {/* رسید */}
                  {tax.receipt && (
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        رسید پرداخت:
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<FileUpload />}
                      >
                        {tax.receipt}
                      </Button>
                    </Box>
                  )}
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات پرداخت
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">تاریخ سررسید:</Typography>
                        <Typography variant="body2">{tax.dueDate}</Typography>
                      </Box>
                      {tax.paidDate && (
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">تاریخ پرداخت:</Typography>
                          <Typography variant="body2" color="success.main">
                            {tax.paidDate}
                          </Typography>
                        </Box>
                      )}
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">وضعیت:</Typography>
                        <Typography variant="body2" color={getStatusColor(tax.status) + '.main'}>
                          {getStatusText(tax.status)}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleEditTax(tax)}
                      >
                        ویرایش مالیات
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}

        {/* Dialog برای اضافه/ویرایش مالیات */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedTax ? 'ویرایش مالیات' : 'افزودن مالیات جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="عنوان مالیات"
                  value={newTax.title}
                  onChange={(e) => setNewTax({ ...newTax, title: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نوع مالیات</InputLabel>
                  <Select
                    value={newTax.type}
                    label="نوع مالیات"
                    onChange={(e) => setNewTax({ ...newTax, type: e.target.value })}
                  >
                    {taxTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="دوره مالیاتی"
                  value={newTax.period}
                  onChange={(e) => setNewTax({ ...newTax, period: e.target.value })}
                  placeholder="مثال: 1402/10"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="مبلغ مالیات"
                  type="number"
                  value={newTax.amount}
                  onChange={(e) => setNewTax({ ...newTax, amount: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ سررسید"
                  type="date"
                  value={newTax.dueDate}
                  onChange={(e) => setNewTax({ ...newTax, dueDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نرخ مالیات (%)"
                  type="number"
                  value={newTax.rate}
                  onChange={(e) => setNewTax({ ...newTax, rate: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="مبلغ مشمول مالیات"
                  type="number"
                  value={newTax.taxableAmount}
                  onChange={(e) => setNewTax({ ...newTax, taxableAmount: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توضیحات"
                  multiline
                  rows={3}
                  value={newTax.description}
                  onChange={(e) => setNewTax({ ...newTax, description: e.target.value })}
                  placeholder="توضیحات مالیات..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveTax} variant="contained">
              {selectedTax ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 