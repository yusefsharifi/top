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
  LinearProgress,
} from '@mui/material';
import { Add, AccountBalance, TrendingUp, TrendingDown } from '@mui/icons-material';

const mockCashFlow = {
  currentBalance: 250000,
  expectedInflow: 180000,
  expectedOutflow: 95000,
  projectedBalance: 335000,
  cashFlowTrend: 'positive',
  cashFlowPercentage: 15,
};

const mockCashTransactions = [
  {
    id: 1,
    date: '2024-04-22',
    description: 'دریافت از مشتری ABC',
    type: 'inflow',
    amount: 50000,
    category: 'فروش',
  },
  {
    id: 2,
    date: '2024-04-22',
    description: 'پرداخت به تأمین‌کننده XYZ',
    type: 'outflow',
    amount: -30000,
    category: 'خرید',
  },
  {
    id: 3,
    date: '2024-04-21',
    description: 'پرداخت حقوق کارکنان',
    type: 'outflow',
    amount: -45000,
    category: 'پرسنلی',
  },
  {
    id: 4,
    date: '2024-04-20',
    description: 'دریافت از مشتری DEF',
    type: 'inflow',
    amount: 75000,
    category: 'فروش',
  },
];

const transactionCategories = [
  'فروش',
  'خرید',
  'پرسنلی',
  'عملیاتی',
  'سرمایه‌گذاری',
  'سایر',
];

export const CashManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    date: '',
    description: '',
    type: 'inflow',
    amount: '',
    category: '',
  });

  const handleAddTransaction = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewTransaction({
      date: '',
      description: '',
      type: 'inflow',
      amount: '',
      category: '',
    });
  };

  const handleSaveTransaction = () => {
    // در اینجا تراکنش جدید ذخیره می‌شود
    handleCloseDialog();
  };

  const totalInflow = mockCashTransactions
    .filter(t => t.type === 'inflow')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutflow = Math.abs(mockCashTransactions
    .filter(t => t.type === 'outflow')
    .reduce((sum, t) => sum + t.amount, 0));

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <AccountBalance sx={{ mr: 1 }} />
            مدیریت نقدینگی
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddTransaction}
          >
            تراکنش جدید
          </Button>
        </Box>

        {/* خلاصه نقدینگی */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                موجودی فعلی
              </Typography>
              <Typography variant="h4" color="primary">
                {mockCashFlow.currentBalance.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                ورودی پیش‌بینی شده
              </Typography>
              <Typography variant="h4" color="success.main">
                {mockCashFlow.expectedInflow.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error" gutterBottom>
                خروجی پیش‌بینی شده
              </Typography>
              <Typography variant="h4" color="error">
                {mockCashFlow.expectedOutflow.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                موجودی پیش‌بینی شده
              </Typography>
              <Typography variant="h4" color="info.main">
                {mockCashFlow.projectedBalance.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* روند جریان نقدی */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            روند جریان نقدی
          </Typography>
          <Box display="flex" alignItems="center" mb={2}>
            <Box sx={{ width: '100%', mr: 1 }}>
              <LinearProgress 
                variant="determinate" 
                value={mockCashFlow.cashFlowPercentage} 
                sx={{ height: 10, borderRadius: 5 }}
                color={mockCashFlow.cashFlowTrend === 'positive' ? 'success' : 'error'}
              />
            </Box>
            <Box sx={{ minWidth: 35 }}>
              <Typography variant="body2" color="textSecondary">
                {mockCashFlow.cashFlowPercentage}%
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" color="textSecondary">
            روند {mockCashFlow.cashFlowTrend === 'positive' ? 'مثبت' : 'منفی'} - 
            {mockCashFlow.cashFlowPercentage}% تغییر نسبت به ماه گذشته
          </Typography>
        </Paper>

        {/* تراکنش‌های نقدی */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>تاریخ</TableCell>
                <TableCell>شرح</TableCell>
                <TableCell>دسته‌بندی</TableCell>
                <TableCell align="right">مبلغ</TableCell>
                <TableCell>نوع</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockCashTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{transaction.date}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{transaction.category}</TableCell>
                  <TableCell 
                    align="right"
                    sx={{
                      color: transaction.amount >= 0 ? 'success.main' : 'error.main',
                    }}
                  >
                    {Math.abs(transaction.amount).toLocaleString()} تومان
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      {transaction.type === 'inflow' ? (
                        <TrendingUp color="success" sx={{ mr: 1 }} />
                      ) : (
                        <TrendingDown color="error" sx={{ mr: 1 }} />
                      )}
                      {transaction.type === 'inflow' ? 'ورودی' : 'خروجی'}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dialog برای ثبت تراکنش جدید */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>ثبت تراکنش نقدی جدید</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ"
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نوع تراکنش</InputLabel>
                  <Select
                    value={newTransaction.type}
                    label="نوع تراکنش"
                    onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value })}
                  >
                    <MenuItem value="inflow">ورودی</MenuItem>
                    <MenuItem value="outflow">خروجی</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>دسته‌بندی</InputLabel>
                  <Select
                    value={newTransaction.category}
                    label="دسته‌بندی"
                    onChange={(e) => setNewTransaction({ ...newTransaction, category: e.target.value })}
                  >
                    {transactionCategories.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category}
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
                  value={newTransaction.amount}
                  onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="شرح تراکنش"
                  multiline
                  rows={3}
                  value={newTransaction.description}
                  onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveTransaction} variant="contained">
              ثبت تراکنش
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 