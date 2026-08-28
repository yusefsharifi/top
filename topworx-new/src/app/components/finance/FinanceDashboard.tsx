import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Payment,
  Receipt,
  AttachMoney,
} from '@mui/icons-material';

const mockFinancialData = {
  totalRevenue: 1250000,
  totalExpenses: 850000,
  netProfit: 400000,
  cashBalance: 250000,
  accountsReceivable: 180000,
  accountsPayable: 95000,
  budgetUtilization: 75,
  profitMargin: 32,
};

export const FinanceDashboard: React.FC = () => {
  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        داشبورد مالی
      </Typography>
      
      <Grid container spacing={3}>
        {/* شاخص‌های کلیدی */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    درآمد کل
                  </Typography>
                  <Typography variant="h6">
                    {mockFinancialData.totalRevenue.toLocaleString()} تومان
                  </Typography>
                </Box>
                <TrendingUp color="success" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    هزینه‌ها
                  </Typography>
                  <Typography variant="h6">
                    {mockFinancialData.totalExpenses.toLocaleString()} تومان
                  </Typography>
                </Box>
                <TrendingDown color="error" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    سود خالص
                  </Typography>
                  <Typography variant="h6" color="success.main">
                    {mockFinancialData.netProfit.toLocaleString()} تومان
                  </Typography>
                </Box>
                <AttachMoney color="success" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    موجودی نقدی
                  </Typography>
                  <Typography variant="h6">
                    {mockFinancialData.cashBalance.toLocaleString()} تومان
                  </Typography>
                </Box>
                <AccountBalance color="primary" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* جزئیات بیشتر */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              حساب‌های دریافتنی
            </Typography>
            <Typography variant="h4" color="primary" gutterBottom>
              {mockFinancialData.accountsReceivable.toLocaleString()} تومان
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {Math.floor(mockFinancialData.accountsReceivable / mockFinancialData.totalRevenue * 100)}% از درآمد کل
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              حساب‌های پرداختنی
            </Typography>
            <Typography variant="h4" color="error" gutterBottom>
              {mockFinancialData.accountsPayable.toLocaleString()} تومان
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {Math.floor(mockFinancialData.accountsPayable / mockFinancialData.totalExpenses * 100)}% از هزینه‌ها
            </Typography>
          </Paper>
        </Grid>
        
        {/* پیشرفت بودجه */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              استفاده از بودجه
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress 
                  variant="determinate" 
                  value={mockFinancialData.budgetUtilization} 
                  sx={{ height: 10, borderRadius: 5 }}
                />
              </Box>
              <Box sx={{ minWidth: 35 }}>
                <Typography variant="body2" color="textSecondary">
                  {mockFinancialData.budgetUtilization}%
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" color="textSecondary">
              {mockFinancialData.budgetUtilization}% از بودجه سالانه استفاده شده
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              حاشیه سود
            </Typography>
            <Typography variant="h4" color="success.main" gutterBottom>
              {mockFinancialData.profitMargin}%
            </Typography>
            <Typography variant="body2" color="textSecondary">
              نسبت سود خالص به درآمد کل
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}; 