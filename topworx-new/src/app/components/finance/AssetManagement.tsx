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
} from '@mui/material';
import { Add, Build, Edit, Delete, Visibility } from '@mui/icons-material';

const mockAssets = [
  {
    id: 1,
    name: 'کامپیوتر سرور',
    category: 'تجهیزات IT',
    purchaseDate: '2023-01-15',
    purchasePrice: 15000000,
    currentValue: 12000000,
    depreciationRate: 20,
    location: 'اتاق سرور',
    status: 'active',
    condition: 'خوب',
    lastMaintenance: '2024-03-15',
    nextMaintenance: '2024-06-15',
  },
  {
    id: 2,
    name: 'ماشین آلات تولید',
    category: 'تجهیزات تولید',
    purchaseDate: '2022-06-20',
    purchasePrice: 50000000,
    currentValue: 35000000,
    depreciationRate: 15,
    location: 'سالن تولید',
    status: 'active',
    condition: 'متوسط',
    lastMaintenance: '2024-02-10',
    nextMaintenance: '2024-05-10',
  },
  {
    id: 3,
    name: 'میز و صندلی اداری',
    category: 'مبلمان',
    purchaseDate: '2023-03-10',
    purchasePrice: 8000000,
    currentValue: 6000000,
    depreciationRate: 10,
    location: 'دفتر مرکزی',
    status: 'active',
    condition: 'خوب',
    lastMaintenance: '2024-01-20',
    nextMaintenance: '2024-04-20',
  },
  {
    id: 4,
    name: 'خودرو شرکت',
    category: 'وسایل نقلیه',
    purchaseDate: '2021-09-05',
    purchasePrice: 25000000,
    currentValue: 15000000,
    depreciationRate: 25,
    location: 'پارکینگ شرکت',
    status: 'maintenance',
    condition: 'نیاز به تعمیر',
    lastMaintenance: '2024-04-01',
    nextMaintenance: '2024-07-01',
  },
];

const assetCategories = [
  'تجهیزات IT',
  'تجهیزات تولید',
  'مبلمان',
  'وسایل نقلیه',
  'ساختمان',
  'سایر',
];

const assetStatuses = [
  'فعال',
  'تعمیر',
  'غیرفعال',
  'فروخته شده',
];

const assetConditions = [
  'عالی',
  'خوب',
  'متوسط',
  'ضعیف',
  'نیاز به تعمیر',
];

export const AssetManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [newAsset, setNewAsset] = useState({
    name: '',
    category: '',
    purchaseDate: '',
    purchasePrice: '',
    depreciationRate: '',
    location: '',
    condition: '',
    description: '',
  });

  const handleAddAsset = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedAsset(null);
    setNewAsset({
      name: '',
      category: '',
      purchaseDate: '',
      purchasePrice: '',
      depreciationRate: '',
      location: '',
      condition: '',
      description: '',
    });
  };

  const handleSaveAsset = () => {
    // در اینجا دارایی جدید ذخیره می‌شود
    handleCloseDialog();
  };

  const handleViewAsset = (asset: any) => {
    setSelectedAsset(asset);
    setOpenDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'maintenance':
        return 'warning';
      case 'inactive':
        return 'error';
      case 'sold':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'فعال';
      case 'maintenance':
        return 'تعمیر';
      case 'inactive':
        return 'غیرفعال';
      case 'sold':
        return 'فروخته شده';
      default:
        return 'نامشخص';
    }
  };

  const totalAssets = mockAssets.reduce((sum, asset) => sum + asset.purchasePrice, 0);
  const currentValue = mockAssets.reduce((sum, asset) => sum + asset.currentValue, 0);
  const totalDepreciation = totalAssets - currentValue;
  const activeAssets = mockAssets.filter(asset => asset.status === 'active').length;

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <Build sx={{ mr: 1 }} />
            مدیریت دارایی‌ها
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddAsset}
          >
            دارایی جدید
          </Button>
        </Box>

        {/* خلاصه دارایی‌ها */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                ارزش کل دارایی‌ها
              </Typography>
              <Typography variant="h4" color="primary">
                {totalAssets.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                ارزش فعلی
              </Typography>
              <Typography variant="h4" color="info.main">
                {currentValue.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error" gutterBottom>
                کل استهلاک
              </Typography>
              <Typography variant="h4" color="error">
                {totalDepreciation.toLocaleString()} تومان
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                دارایی‌های فعال
              </Typography>
              <Typography variant="h4" color="success.main">
                {activeAssets}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* جدول دارایی‌ها */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>نام دارایی</TableCell>
                <TableCell>دسته‌بندی</TableCell>
                <TableCell>محل</TableCell>
                <TableCell align="right">قیمت خرید</TableCell>
                <TableCell align="right">ارزش فعلی</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>شرایط</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockAssets.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell>{asset.name}</TableCell>
                  <TableCell>{asset.category}</TableCell>
                  <TableCell>{asset.location}</TableCell>
                  <TableCell align="right">
                    {asset.purchasePrice.toLocaleString()} تومان
                  </TableCell>
                  <TableCell align="right">
                    {asset.currentValue.toLocaleString()} تومان
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusText(asset.status)}
                      color={getStatusColor(asset.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={asset.condition}
                      color={asset.condition === 'نیاز به تعمیر' ? 'error' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleViewAsset(asset)}
                      >
                        <Visibility />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="info"
                        onClick={() => handleViewAsset(asset)}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleViewAsset(asset)}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dialog برای مشاهده/ویرایش دارایی */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedAsset ? 'جزئیات دارایی' : 'افزودن دارایی جدید'}
          </DialogTitle>
          <DialogContent>
            {selectedAsset ? (
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="نام دارایی"
                    value={selectedAsset.name}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="دسته‌بندی"
                    value={selectedAsset.category}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="تاریخ خرید"
                    value={selectedAsset.purchaseDate}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="قیمت خرید"
                    value={selectedAsset.purchasePrice.toLocaleString()}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="ارزش فعلی"
                    value={selectedAsset.currentValue.toLocaleString()}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="نرخ استهلاک"
                    value={`${selectedAsset.depreciationRate}%`}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="محل"
                    value={selectedAsset.location}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="آخرین تعمیر"
                    value={selectedAsset.lastMaintenance}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="تعمیر بعدی"
                    value={selectedAsset.nextMaintenance}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="وضعیت"
                    value={getStatusText(selectedAsset.status)}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
              </Grid>
            ) : (
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="نام دارایی"
                    value={newAsset.name}
                    onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>دسته‌بندی</InputLabel>
                    <Select
                      value={newAsset.category}
                      label="دسته‌بندی"
                      onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value })}
                    >
                      {assetCategories.map((category) => (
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
                    label="تاریخ خرید"
                    type="date"
                    value={newAsset.purchaseDate}
                    onChange={(e) => setNewAsset({ ...newAsset, purchaseDate: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="قیمت خرید"
                    type="number"
                    value={newAsset.purchasePrice}
                    onChange={(e) => setNewAsset({ ...newAsset, purchasePrice: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="نرخ استهلاک (%)"
                    type="number"
                    value={newAsset.depreciationRate}
                    onChange={(e) => setNewAsset({ ...newAsset, depreciationRate: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="محل"
                    value={newAsset.location}
                    onChange={(e) => setNewAsset({ ...newAsset, location: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>شرایط</InputLabel>
                    <Select
                      value={newAsset.condition}
                      label="شرایط"
                      onChange={(e) => setNewAsset({ ...newAsset, condition: e.target.value })}
                    >
                      {assetConditions.map((condition) => (
                        <MenuItem key={condition} value={condition}>
                          {condition}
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
                    value={newAsset.description}
                    onChange={(e) => setNewAsset({ ...newAsset, description: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            {!selectedAsset && (
              <Button onClick={handleSaveAsset} variant="contained">
                ثبت دارایی
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 