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
  LinearProgress,
} from '@mui/material';
import { TrendingUp, Analytics, Timeline, ShowChart } from '@mui/icons-material';

const mockForecasts = [
  {
    id: 1,
    productName: 'لپ‌تاپ Dell XPS 13',
    sku: 'LAP-001',
    currentStock: 25,
    forecastedDemand: 35,
    confidence: 85,
    nextMonth: 40,
    nextQuarter: 120,
    seasonality: 'high',
    trend: 'increasing',
    lastUpdated: '2024-04-22',
  },
  {
    id: 2,
    productName: 'ماوس بی‌سیم Logitech',
    sku: 'MOU-002',
    currentStock: 0,
    forecastedDemand: 50,
    confidence: 92,
    nextMonth: 60,
    nextQuarter: 180,
    seasonality: 'medium',
    trend: 'stable',
    lastUpdated: '2024-04-22',
  },
  {
    id: 3,
    productName: 'کیف چرمی مردانه',
    sku: 'BAG-003',
    currentStock: 8,
    forecastedDemand: 15,
    confidence: 78,
    nextMonth: 18,
    nextQuarter: 45,
    seasonality: 'low',
    trend: 'decreasing',
    lastUpdated: '2024-04-22',
  },
];

const forecastPeriods = [
  '1 ماه',
  '3 ماه',
  '6 ماه',
  '1 سال',
];

const confidenceLevels = [
  'کم (60-70%)',
  'متوسط (70-80%)',
  'بالا (80-90%)',
  'خیلی بالا (90%+)',
];

export const DemandForecasting: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedForecast, setSelectedForecast] = useState<any>(null);
  const [newForecast, setNewForecast] = useState({
    productName: '',
    sku: '',
    currentStock: '',
    forecastedDemand: '',
    confidence: '',
    period: '',
    notes: '',
  });

  const handleAddForecast = () => {
    setSelectedForecast(null);
    setOpenDialog(true);
  };

  const handleEditForecast = (forecast: any) => {
    setSelectedForecast(forecast);
    setNewForecast({
      productName: forecast.productName,
      sku: forecast.sku,
      currentStock: forecast.currentStock.toString(),
      forecastedDemand: forecast.forecastedDemand.toString(),
      confidence: forecast.confidence.toString(),
      period: '1 ماه',
      notes: '',
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedForecast(null);
    setNewForecast({
      productName: '',
      sku: '',
      currentStock: '',
      forecastedDemand: '',
      confidence: '',
      period: '',
      notes: '',
    });
  };

  const handleSaveForecast = () => {
    // در اینجا پیش‌بینی ذخیره می‌شود
    handleCloseDialog();
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return 'success';
      case 'stable':
        return 'info';
      case 'decreasing':
        return 'error';
      default:
        return 'default';
    }
  };

  const getTrendText = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return 'صعودی';
      case 'stable':
        return 'ثابت';
      case 'decreasing':
        return 'نزولی';
      default:
        return 'نامشخص';
    }
  };

  const getSeasonalityColor = (seasonality: string) => {
    switch (seasonality) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const getSeasonalityText = (seasonality: string) => {
    switch (seasonality) {
      case 'high':
        return 'زیاد';
      case 'medium':
        return 'متوسط';
      case 'low':
        return 'کم';
      default:
        return 'نامشخص';
    }
  };

  const totalForecasted = mockForecasts.reduce((sum, f) => sum + f.forecastedDemand, 0);
  const averageConfidence = mockForecasts.reduce((sum, f) => sum + f.confidence, 0) / mockForecasts.length;
  const highConfidenceForecasts = mockForecasts.filter(f => f.confidence >= 80).length;

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <Analytics sx={{ mr: 1 }} />
            پیش‌بینی تقاضا
          </Typography>
          <Button
            variant="contained"
            startIcon={<TrendingUp />}
            onClick={handleAddForecast}
          >
            پیش‌بینی جدید
          </Button>
        </Box>

        {/* خلاصه آمار */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                {totalForecasted}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل تقاضای پیش‌بینی شده
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {averageConfidence.toFixed(1)}%
              </Typography>
              <Typography variant="body2" color="textSecondary">
                میانگین اطمینان
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                {highConfidenceForecasts}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                پیش‌بینی‌های با اطمینان بالا
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {mockForecasts.length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                محصولات تحت پوشش
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>محصول</TableCell>
                <TableCell align="right">موجودی فعلی</TableCell>
                <TableCell align="right">تقاضای پیش‌بینی شده</TableCell>
                <TableCell>اطمینان</TableCell>
                <TableCell>روند</TableCell>
                <TableCell>فصلی بودن</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockForecasts.map((forecast) => (
                <TableRow key={forecast.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {forecast.productName}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {forecast.sku}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">{forecast.currentStock}</TableCell>
                  <TableCell align="right">{forecast.forecastedDemand}</TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Box sx={{ width: '100%', mr: 1 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={forecast.confidence} 
                          sx={{ height: 6, borderRadius: 3 }}
                          color={forecast.confidence >= 80 ? 'success' : forecast.confidence >= 70 ? 'warning' : 'error'}
                        />
                      </Box>
                      <Typography variant="body2" color="textSecondary">
                        {forecast.confidence}%
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getTrendText(forecast.trend)}
                      color={getTrendColor(forecast.trend) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getSeasonalityText(forecast.seasonality)}
                      color={getSeasonalityColor(forecast.seasonality) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleEditForecast(forecast)}
                      >
                        <ShowChart sx={{ fontSize: 16 }} />
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dialog برای اضافه/ویرایش پیش‌بینی */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedForecast ? 'ویرایش پیش‌بینی' : 'افزودن پیش‌بینی جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نام محصول"
                  value={newForecast.productName}
                  onChange={(e) => setNewForecast({ ...newForecast, productName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="SKU"
                  value={newForecast.sku}
                  onChange={(e) => setNewForecast({ ...newForecast, sku: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="موجودی فعلی"
                  type="number"
                  value={newForecast.currentStock}
                  onChange={(e) => setNewForecast({ ...newForecast, currentStock: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تقاضای پیش‌بینی شده"
                  type="number"
                  value={newForecast.forecastedDemand}
                  onChange={(e) => setNewForecast({ ...newForecast, forecastedDemand: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="سطح اطمینان (%)"
                  type="number"
                  value={newForecast.confidence}
                  onChange={(e) => setNewForecast({ ...newForecast, confidence: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>دوره پیش‌بینی</InputLabel>
                  <Select
                    value={newForecast.period}
                    label="دوره پیش‌بینی"
                    onChange={(e) => setNewForecast({ ...newForecast, period: e.target.value })}
                  >
                    {forecastPeriods.map((period) => (
                      <MenuItem key={period} value={period}>
                        {period}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توضیحات"
                  multiline
                  rows={3}
                  value={newForecast.notes}
                  onChange={(e) => setNewForecast({ ...newForecast, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveForecast} variant="contained">
              {selectedForecast ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 