import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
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
  Grid,
  Rating,
} from '@mui/material';
import { Add, Edit, Delete, Business, Phone, Email, Star } from '@mui/icons-material';

const mockSuppliers = [
  {
    id: 1,
    name: 'تأمین‌کننده A',
    contactPerson: 'علی احمدی',
    phone: '+98-912-123-4567',
    email: 'info@suppliera.com',
    address: 'تهران، خیابان ولیعصر، پلاک 123',
    category: 'الکترونیک',
    rating: 4.5,
    totalOrders: 45,
    onTimeDelivery: 95,
    qualityScore: 92,
    costScore: 88,
    status: 'active',
    contractEndDate: '2024-12-31',
    totalSpent: 2500000000,
  },
  {
    id: 2,
    name: 'تأمین‌کننده B',
    contactPerson: 'مریم محمدی',
    phone: '+98-912-123-4568',
    email: 'sales@supplierb.com',
    address: 'اصفهان، خیابان چهارباغ، پلاک 456',
    category: 'پوشاک',
    rating: 4.2,
    totalOrders: 32,
    onTimeDelivery: 88,
    qualityScore: 89,
    costScore: 85,
    status: 'active',
    contractEndDate: '2024-10-15',
    totalSpent: 1800000000,
  },
  {
    id: 3,
    name: 'تأمین‌کننده C',
    contactPerson: 'حسن رضایی',
    phone: '+98-912-123-4569',
    email: 'contact@supplierc.com',
    address: 'مشهد، خیابان امام رضا، پلاک 789',
    category: 'لوازم خانگی',
    rating: 3.8,
    totalOrders: 28,
    onTimeDelivery: 82,
    qualityScore: 85,
    costScore: 90,
    status: 'warning',
    contractEndDate: '2024-08-20',
    totalSpent: 1200000000,
  },
];

const supplierCategories = [
  'الکترونیک',
  'پوشاک',
  'لوازم خانگی',
  'کتاب',
  'خودرو',
  'سایر',
];

const supplierStatuses = [
  'فعال',
  'هشدار',
  'غیرفعال',
  'در حال بررسی',
];

export const SupplierManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    category: '',
    contractEndDate: '',
    notes: '',
  });

  const handleAddSupplier = () => {
    setSelectedSupplier(null);
    setOpenDialog(true);
  };

  const handleEditSupplier = (supplier: any) => {
    setSelectedSupplier(supplier);
    setNewSupplier({
      name: supplier.name,
      contactPerson: supplier.contactPerson,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      category: supplier.category,
      contractEndDate: supplier.contractEndDate,
      notes: '',
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedSupplier(null);
    setNewSupplier({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      category: '',
      contractEndDate: '',
      notes: '',
    });
  };

  const handleSaveSupplier = () => {
    // در اینجا تأمین‌کننده ذخیره می‌شود
    handleCloseDialog();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'warning':
        return 'warning';
      case 'inactive':
        return 'error';
      case 'review':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'فعال';
      case 'warning':
        return 'هشدار';
      case 'inactive':
        return 'غیرفعال';
      case 'review':
        return 'در حال بررسی';
      default:
        return 'نامشخص';
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 90) return 'success';
    if (score >= 80) return 'warning';
    return 'error';
  };

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <Business sx={{ mr: 1 }} />
            مدیریت تأمین‌کنندگان
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddSupplier}
          >
            تأمین‌کننده جدید
          </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>نام تأمین‌کننده</TableCell>
                <TableCell>دسته‌بندی</TableCell>
                <TableCell>تماس</TableCell>
                <TableCell>امتیاز</TableCell>
                <TableCell>تحویل به موقع</TableCell>
                <TableCell>کیفیت</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockSuppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {supplier.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {supplier.contactPerson}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{supplier.category}</TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2">
                        {supplier.phone}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {supplier.email}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Rating value={supplier.rating} readOnly size="small" />
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {supplier.rating}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={`${supplier.onTimeDelivery}%`}
                      color={supplier.onTimeDelivery >= 90 ? 'success' : supplier.onTimeDelivery >= 80 ? 'warning' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={`${supplier.qualityScore}%`}
                      color={getQualityColor(supplier.qualityScore) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusText(supplier.status)}
                      color={getStatusColor(supplier.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEditSupplier(supplier)}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleEditSupplier(supplier)}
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

        {/* Dialog برای اضافه/ویرایش تأمین‌کننده */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedSupplier ? 'ویرایش تأمین‌کننده' : 'افزودن تأمین‌کننده جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نام تأمین‌کننده"
                  value={newSupplier.name}
                  onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="شخص تماس"
                  value={newSupplier.contactPerson}
                  onChange={(e) => setNewSupplier({ ...newSupplier, contactPerson: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="شماره تماس"
                  value={newSupplier.phone}
                  onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ایمیل"
                  type="email"
                  value={newSupplier.email}
                  onChange={(e) => setNewSupplier({ ...newSupplier, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>دسته‌بندی</InputLabel>
                  <Select
                    value={newSupplier.category}
                    label="دسته‌بندی"
                    onChange={(e) => setNewSupplier({ ...newSupplier, category: e.target.value })}
                  >
                    {supplierCategories.map((category) => (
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
                  label="تاریخ پایان قرارداد"
                  type="date"
                  value={newSupplier.contractEndDate}
                  onChange={(e) => setNewSupplier({ ...newSupplier, contractEndDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="آدرس"
                  value={newSupplier.address}
                  onChange={(e) => setNewSupplier({ ...newSupplier, address: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توضیحات"
                  multiline
                  rows={3}
                  value={newSupplier.notes}
                  onChange={(e) => setNewSupplier({ ...newSupplier, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveSupplier} variant="contained">
              {selectedSupplier ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 