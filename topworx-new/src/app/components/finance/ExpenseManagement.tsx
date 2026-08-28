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
} from '@mui/icons-material';

const mockExpenses = [
  {
    id: 1,
    title: 'خرید تجهیزات اداری',
    category: 'office-supplies',
    amount: 2500000,
    date: '1402/11/15',
    status: 'approved',
    approvedBy: 'مدیر مالی',
    approvedDate: '1402/11/16',
    description: 'خرید میز، صندلی و تجهیزات اداری برای بخش جدید',
    receipt: 'receipt-001.pdf',
    department: 'توسعه نرم‌افزار',
    employee: 'علی احمدی',
    budget: 3000000,
    remainingBudget: 500000,
  },
  {
    id: 2,
    title: 'سفر کاری تهران',
    category: 'travel',
    amount: 1800000,
    date: '1402/11/10',
    status: 'pending',
    approvedBy: '',
    approvedDate: '',
    description: 'سفر کاری برای شرکت در کنفرانس فناوری',
    receipt: 'receipt-002.pdf',
    department: 'فروش',
    employee: 'فاطمه محمدی',
    budget: 2000000,
    remainingBudget: 200000,
  },
  {
    id: 3,
    title: 'نرم‌افزار لایسنس',
    category: 'software',
    amount: 5000000,
    date: '1402/11/08',
    status: 'approved',
    approvedBy: 'مدیر فنی',
    approvedDate: '1402/11/09',
    description: 'خرید لایسنس نرم‌افزارهای توسعه',
    receipt: 'receipt-003.pdf',
    department: 'توسعه نرم‌افزار',
    employee: 'محمد رضایی',
    budget: 6000000,
    remainingBudget: 1000000,
  },
  {
    id: 4,
    title: 'تعمیرات ساختمان',
    category: 'maintenance',
    amount: 3500000,
    date: '1402/11/05',
    status: 'rejected',
    approvedBy: 'مدیر مالی',
    approvedDate: '1402/11/06',
    description: 'تعمیرات سیستم تهویه مطبوع',
    receipt: '',
    department: 'عملیات',
    employee: 'زهرا کریمی',
    budget: 4000000,
    remainingBudget: 500000,
    rejectionReason: 'هزینه بیش از حد مجاز',
  },
];

const expenseCategories = [
  { value: 'office-supplies', label: 'تجهیزات اداری', color: 'primary' },
  { value: 'travel', label: 'سفر', color: 'secondary' },
  { value: 'software', label: 'نرم‌افزار', color: 'info' },
  { value: 'maintenance', label: 'تعمیرات', color: 'warning' },
  { value: 'marketing', label: 'بازاریابی', color: 'success' },
  { value: 'utilities', label: 'خدمات شهری', color: 'default' },
  { value: 'insurance', label: 'بیمه', color: 'error' },
];

const expenseStatuses = [
  { value: 'pending', label: 'در انتظار تأیید', color: 'warning' },
  { value: 'approved', label: 'تأیید شده', color: 'success' },
  { value: 'rejected', label: 'رد شده', color: 'error' },
  { value: 'paid', label: 'پرداخت شده', color: 'info' },
];

const departments = [
  'توسعه نرم‌افزار',
  'طراحی',
  'مدیریت',
  'فروش',
  'پشتیبانی',
  'مالی',
  'عملیات',
];

export const ExpenseManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<any>(null);
  const [newExpense, setNewExpense] = useState({
    title: '',
    category: '',
    amount: '',
    date: '',
    description: '',
    department: '',
    employee: '',
    budget: '',
  });

  const handleAddExpense = () => {
    setSelectedExpense(null);
    setOpenDialog(true);
  };

  const handleEditExpense = (expense: any) => {
    setSelectedExpense(expense);
    setNewExpense({
      title: expense.title,
      category: expense.category,
      amount: expense.amount.toString(),
      date: expense.date,
      description: expense.description,
      department: expense.department,
      employee: expense.employee,
      budget: expense.budget.toString(),
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedExpense(null);
    setNewExpense({
      title: '',
      category: '',
      amount: '',
      date: '',
      description: '',
      department: '',
      employee: '',
      budget: '',
    });
  };

  const handleSaveExpense = () => {
    // در اینجا هزینه ذخیره می‌شود
    handleCloseDialog();
  };

  const getCategoryColor = (category: string) => {
    const expenseCategory = expenseCategories.find(c => c.value === category);
    return expenseCategory ? expenseCategory.color : 'default';
  };

  const getCategoryText = (category: string) => {
    const expenseCategory = expenseCategories.find(c => c.value === category);
    return expenseCategory ? expenseCategory.label : 'نامشخص';
  };

  const getStatusColor = (status: string) => {
    const expenseStatus = expenseStatuses.find(s => s.value === status);
    return expenseStatus ? expenseStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const expenseStatus = expenseStatuses.find(s => s.value === status);
    return expenseStatus ? expenseStatus.label : 'نامشخص';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle color="success" />;
      case 'rejected':
        return <Warning color="error" />;
      case 'pending':
        return <Warning color="warning" />;
      case 'paid':
        return <CheckCircle color="info" />;
      default:
        return <Receipt color="action" />;
    }
  };

  const totalExpenses = mockExpenses.length;
  const approvedExpenses = mockExpenses.filter(e => e.status === 'approved').length;
  const pendingExpenses = mockExpenses.filter(e => e.status === 'pending').length;
  const totalAmount = mockExpenses.reduce((sum, e) => sum + e.amount, 0);
  const approvedAmount = mockExpenses.filter(e => e.status === 'approved').reduce((sum, e) => sum + e.amount, 0);

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <Receipt sx={{ mr: 1 }} />
            مدیریت هزینه‌ها
          </Typography>
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<FileUpload />}
            >
              آپلود رسید
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAddExpense}
            >
              هزینه جدید
            </Button>
          </Box>
        </Box>

        {/* خلاصه آمار */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                {totalExpenses}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل هزینه‌ها
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {totalAmount.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل مبلغ
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {pendingExpenses}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                در انتظار تأیید
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                {approvedAmount.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                مبلغ تأیید شده
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* هشدار بودجه */}
        {mockExpenses.some(e => e.remainingBudget < 0) && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            برخی بخش‌ها از بودجه تعیین شده فراتر رفته‌اند!
          </Alert>
        )}

        {/* لیست هزینه‌ها */}
        {mockExpenses.map((expense) => (
          <Accordion key={expense.id} sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <Box>
                  <Typography variant="h6">{expense.title}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {expense.department} • {expense.employee}
                  </Typography>
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  <Chip
                    label={expense.amount.toLocaleString() + ' تومان'}
                    color="success"
                    size="small"
                  />
                  <Chip
                    label={getCategoryText(expense.category)}
                    color={getCategoryColor(expense.category) as any}
                    size="small"
                  />
                  <Box display="flex" alignItems="center" gap={1}>
                    {getStatusIcon(expense.status)}
                    <Chip
                      label={getStatusText(expense.status)}
                      color={getStatusColor(expense.status) as any}
                      size="small"
                    />
                  </Box>
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  {/* جزئیات هزینه */}
                  <Typography variant="subtitle2" gutterBottom>
                    توضیحات:
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {expense.description}
                  </Typography>

                  {/* بودجه */}
                  <Typography variant="subtitle2" gutterBottom>
                    وضعیت بودجه:
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">بودجه تخصیص یافته:</Typography>
                      <Typography variant="body2">{expense.budget.toLocaleString()} تومان</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb=1>
                      <Typography variant="body2">هزینه فعلی:</Typography>
                      <Typography variant="body2" color="error">
                        {expense.amount.toLocaleString()} تومان
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb=1>
                      <Typography variant="body2">بودجه باقی‌مانده:</Typography>
                      <Typography variant="body2" color={expense.remainingBudget >= 0 ? 'success.main' : 'error'}>
                        {expense.remainingBudget.toLocaleString()} تومان
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(expense.amount / expense.budget) * 100}
                      color={expense.remainingBudget >= 0 ? 'success' : 'error'}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>

                  {/* رسید */}
                  {expense.receipt && (
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        رسید:
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<FileUpload />}
                      >
                        {expense.receipt}
                      </Button>
                    </Box>
                  )}
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات تأیید
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">تاریخ:</Typography>
                        <Typography variant="body2">{expense.date}</Typography>
                      </Box>
                      {expense.approvedBy && (
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">تأییدکننده:</Typography>
                          <Typography variant="body2">{expense.approvedBy}</Typography>
                        </Box>
                      )}
                      {expense.approvedDate && (
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">تاریخ تأیید:</Typography>
                          <Typography variant="body2">{expense.approvedDate}</Typography>
                        </Box>
                      )}
                      {expense.rejectionReason && (
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">دلیل رد:</Typography>
                          <Typography variant="body2" color="error">
                            {expense.rejectionReason}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                    
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleEditExpense(expense)}
                      >
                        ویرایش هزینه
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}

        {/* Dialog برای اضافه/ویرایش هزینه */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedExpense ? 'ویرایش هزینه' : 'افزودن هزینه جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="عنوان هزینه"
                  value={newExpense.title}
                  onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>دسته‌بندی</InputLabel>
                  <Select
                    value={newExpense.category}
                    label="دسته‌بندی"
                    onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  >
                    {expenseCategories.map((category) => (
                      <MenuItem key={category.value} value={category.value}>
                        {category.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="مبلغ"
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ"
                  type="date"
                  value={newExpense.date}
                  onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>بخش</InputLabel>
                  <Select
                    value={newExpense.department}
                    label="بخش"
                    onChange={(e) => setNewExpense({ ...newExpense, department: e.target.value })}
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
                <TextField
                  fullWidth
                  label="کارمند"
                  value={newExpense.employee}
                  onChange={(e) => setNewExpense({ ...newExpense, employee: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="بودجه تخصیص یافته"
                  type="number"
                  value={newExpense.budget}
                  onChange={(e) => setNewExpense({ ...newExpense, budget: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توضیحات"
                  multiline
                  rows={3}
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  placeholder="توضیحات کامل هزینه..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveExpense} variant="contained">
              {selectedExpense ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 