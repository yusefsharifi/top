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
  Chip,
} from '@mui/material';
import { Add, AccountBalance, TrendingUp, TrendingDown } from '@mui/icons-material';

const mockBudgets = [
  {
    id: 1,
    name: 'بودجه عملیاتی',
    totalBudget: 500000,
    spentAmount: 375000,
    remainingAmount: 125000,
    period: '2024',
    status: 'on-track',
    category: 'عملیاتی',
    lastUpdated: '2024-04-22',
  },
  {
    id: 2,
    name: 'بودجه پرسنلی',
    totalBudget: 300000,
    spentAmount: 280000,
    remainingAmount: 20000,
    period: '2024',
    status: 'warning',
    category: 'پرسنلی',
    lastUpdated: '2024-04-22',
  },
  {
    id: 3,
    name: 'بودجه بازاریابی',
    totalBudget: 150000,
    spentAmount: 90000,
    remainingAmount: 60000,
    period: '2024',
    status: 'on-track',
    category: 'بازاریابی',
    lastUpdated: '2024-04-22',
  },
  {
    id: 4,
    name: 'بودجه تحقیق و توسعه',
    totalBudget: 200000,
    spentAmount: 220000,
    remainingAmount: -20000,
    period: '2024',
    status: 'over-budget',
    category: 'تحقیق و توسعه',
    lastUpdated: '2024-04-22',
  },
];

const budgetCategories = [
  'عملیاتی',
  'پرسنلی',
  'بازاریابی',
  'تحقیق و توسعه',
  'سرمایه‌گذاری',
  'سایر',
];

export const Budgeting: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [newBudget, setNewBudget] = useState({
    name: '',
    totalBudget: '',
    period: '',
    category: '',
    description: '',
  });

  const handleAddBudget = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewBudget({
      name: '',
      totalBudget: '',
      period: '',
      category: '',
      description: '',
    });
  };

  const handleSaveBudget = () => {
    // در اینجا بودجه جدید ذخیره می‌شود
    handleCloseDialog();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track':
        return 'success';
      case 'warning':
        return 'warning';
      case 'over-budget':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'on-track':
        return 'در مسیر';
      case 'warning':
        return 'هشدار';
      case 'over-budget':
        return 'فراتر از بودجه';
      default:
        return 'نامشخص';
    }
  };

  const totalBudget = mockBudgets.reduce((sum, budget) => sum + budget.totalBudget, 0);
  const totalSpent = mockBudgets.reduce((sum, budget) => sum + budget.spentAmount, 0);
  const totalRemaining = mockBudgets.reduce((sum, budget) => sum + budget.remainingAmount, 0);
  const utilizationRate = (totalSpent / totalBudget) * 100;

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <AccountBalance sx={{ mr: 1 }} />
            بودجه‌بندی
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddBudget}
          >
            بودجه جدید
          </Button>
        </Box>

        {/* خلاصه بودجه */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                کل بودجه
              </Typography>
              <Typography variant="h4" color="primary">
                {totalBudget.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error" gutterBottom>
                هزینه شده
              </Typography>
              <Typography variant="h4" color="error">
                {totalSpent.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                باقی‌مانده
              </Typography>
              <Typography variant="h4" color="success.main">
                {totalRemaining.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                نرخ استفاده
              </Typography>
              <Typography variant="h4" color="info.main">
                {utilizationRate.toFixed(1)}%
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* روند استفاده از بودجه */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            روند استفاده از بودجه
          </Typography>
          <Box display="flex" alignItems="center" mb={2}>
            <Box sx={{ width: '100%', mr: 1 }}>
              <LinearProgress 
                variant="determinate" 
                value={utilizationRate} 
                sx={{ height: 10, borderRadius: 5 }}
                color={utilizationRate > 100 ? 'error' : utilizationRate > 80 ? 'warning' : 'success'}
              />
            </Box>
            <Box sx={{ minWidth: 35 }}>
              <Typography variant="body2" color="textSecondary">
                {utilizationRate.toFixed(1)}%
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" color="textSecondary">
            {utilizationRate > 100 ? 'فراتر از بودجه' : utilizationRate > 80 ? 'نزدیک به محدودیت بودجه' : 'در محدوده بودجه'}
          </Typography>
        </Paper>

        {/* جدول بودجه‌ها */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>نام بودجه</TableCell>
                <TableCell>دسته‌بندی</TableCell>
                <TableCell align="right">کل بودجه</TableCell>
                <TableCell align="right">هزینه شده</TableCell>
                <TableCell align="right">باقی‌مانده</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>نرخ استفاده</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockBudgets.map((budget) => {
                const utilization = (budget.spentAmount / budget.totalBudget) * 100;
                return (
                  <TableRow key={budget.id}>
                    <TableCell>{budget.name}</TableCell>
                    <TableCell>{budget.category}</TableCell>
                    <TableCell align="right">
                      {budget.totalBudget.toLocaleString()} تومان
                    </TableCell>
                    <TableCell align="right">
                      {budget.spentAmount.toLocaleString()} تومان
                    </TableCell>
                    <TableCell 
                      align="right"
                      sx={{
                        color: budget.remainingAmount >= 0 ? 'success.main' : 'error.main',
                      }}
                    >
                      {budget.remainingAmount.toLocaleString()} تومان
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(budget.status)}
                        color={getStatusColor(budget.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center">
                        <Box sx={{ width: '100%', mr: 1 }}>
                          <LinearProgress 
                            variant="determinate" 
                            value={Math.min(utilization, 100)} 
                            sx={{ height: 6, borderRadius: 3 }}
                            color={utilization > 100 ? 'error' : utilization > 80 ? 'warning' : 'success'}
                          />
                        </Box>
                        <Typography variant="body2" color="textSecondary">
                          {utilization.toFixed(1)}%
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dialog برای ایجاد بودجه جدید */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>ایجاد بودجه جدید</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نام بودجه"
                  value={newBudget.name}
                  onChange={(e) => setNewBudget({ ...newBudget, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>دسته‌بندی</InputLabel>
                  <Select
                    value={newBudget.category}
                    label="دسته‌بندی"
                    onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                  >
                    {budgetCategories.map((category) => (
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
                  label="مبلغ کل بودجه"
                  type="number"
                  value={newBudget.totalBudget}
                  onChange={(e) => setNewBudget({ ...newBudget, totalBudget: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="دوره بودجه"
                  value={newBudget.period}
                  onChange={(e) => setNewBudget({ ...newBudget, period: e.target.value })}
                  placeholder="مثال: 2024"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توضیحات"
                  multiline
                  rows={3}
                  value={newBudget.description}
                  onChange={(e) => setNewBudget({ ...newBudget, description: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveBudget} variant="contained">
              ایجاد بودجه
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 