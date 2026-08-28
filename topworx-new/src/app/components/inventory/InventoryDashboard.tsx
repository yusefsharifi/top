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
  Inventory,
  LocalShipping,
  Warning,
  TrendingUp,
  Category,
  LocationOn,
  AttachMoney,
} from '@mui/icons-material';

const mockInventoryData = {
  totalProducts: 1250,
  totalValue: 2500000,
  lowStockItems: 45,
  outOfStockItems: 12,
  warehouseUtilization: 78,
  turnoverRate: 4.2,
  averageStockLevel: 85,
  reorderPoints: 23,
};

const mockCategoryData = [
  { name: 'الکترونیک', value: 35, color: '#2196F3' },
  { name: 'پوشاک', value: 25, color: '#4CAF50' },
  { name: 'کتاب', value: 20, color: '#FF9800' },
  { name: 'خودرو', value: 15, color: '#F44336' },
  { name: 'سایر', value: 5, color: '#9C27B0' },
];

export const InventoryDashboard: React.FC = () => {
  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        داشبورد انبار
      </Typography>
      
      <Grid container spacing={3}>
        {/* شاخص‌های کلیدی */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    کل محصولات
                  </Typography>
                  <Typography variant="h6">
                    {mockInventoryData.totalProducts.toLocaleString()}
                  </Typography>
                </Box>
                <Inventory color="primary" />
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
                    ارزش کل موجودی
                  </Typography>
                  <Typography variant="h6">
                    {mockInventoryData.totalValue.toLocaleString()} تومان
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
                    محصولات کم‌موجود
                  </Typography>
                  <Typography variant="h6" color="warning.main">
                    {mockInventoryData.lowStockItems}
                  </Typography>
                </Box>
                <Warning color="warning" />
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
                    محصولات ناموجود
                  </Typography>
                  <Typography variant="h6" color="error.main">
                    {mockInventoryData.outOfStockItems}
                  </Typography>
                </Box>
                <LocalShipping color="error" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* استفاده از انبار */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              استفاده از انبار
            </Typography>
            <Box display="flex" alignItems="center" mb={2}>
              <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress 
                  variant="determinate" 
                  value={mockInventoryData.warehouseUtilization} 
                  sx={{ height: 10, borderRadius: 5 }}
                  color={mockInventoryData.warehouseUtilization > 80 ? 'warning' : 'success'}
                />
              </Box>
              <Box sx={{ minWidth: 35 }}>
                <Typography variant="body2" color="textSecondary">
                  {mockInventoryData.warehouseUtilization}%
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" color="textSecondary">
              {mockInventoryData.warehouseUtilization}% از ظرفیت انبار استفاده شده
            </Typography>
          </Paper>
        </Grid>
        
        {/* نرخ گردش موجودی */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              نرخ گردش موجودی
            </Typography>
            <Typography variant="h4" color="success.main" gutterBottom>
              {mockInventoryData.turnoverRate}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              میانگین گردش موجودی در سال
            </Typography>
          </Paper>
        </Grid>
        
        {/* توزیع محصولات بر اساس دسته‌بندی */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              توزیع محصولات
            </Typography>
            <Box>
              {mockCategoryData.map((category, index) => (
                <Box key={index} display="flex" alignItems="center" mb={2}>
                  <Box 
                    sx={{ 
                      width: 12, 
                      height: 12, 
                      borderRadius: '50%', 
                      backgroundColor: category.color,
                      mr: 2 
                    }} 
                  />
                  <Typography variant="body2" sx={{ flex: 1 }}>
                    {category.name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {category.value}%
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
        
        {/* آمار اضافی */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              آمار اضافی
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  میانگین سطح موجودی
                </Typography>
                <Typography variant="h6" color="primary">
                  {mockInventoryData.averageStockLevel}%
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  نقاط سفارش مجدد
                </Typography>
                <Typography variant="h6" color="warning.main">
                  {mockInventoryData.reorderPoints}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}; 