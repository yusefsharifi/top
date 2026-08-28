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
} from '@mui/material';
import { Add, Edit, Delete, Inbox, Outbox, TrendingUp, TrendingDown } from '@mui/icons-material';

const mockStockMovements = [
  {
    id: 1,
    productName: 'لپ‌تاپ Dell XPS 13',
    sku: 'LAP-001',
    type: 'in',
    quantity: 50,
    date: '2024-04-22',
    reference: 'PO-001',
    warehouse: 'انبار مرکزی',
    location: 'قفسه A-1',
    operator: 'علی احمدی',
    notes: 'سفارش از تأمین‌کننده A',
  },
  {
    id: 2,
    productName: 'ماوس بی‌سیم Logitech',
    sku: 'MOU-002',
    type: 'out',
    quantity: -25,
    date: '2024-04-22',
    reference: 'SO-001',
    warehouse: 'انبار مرکزی',
    location: 'قفسه A-2',
    operator: 'مریم محمدی',
    notes: 'فروش به مشتری ABC',
  },
  {
    id: 3,
    productName: 'کیف چرمی مردانه',
    sku: 'BAG-003',
    type: 'adjustment',
    quantity: 5,
    date: '2024-04-21',
    reference: 'ADJ-001',
    warehouse: 'انبار شمال',
    location: 'قفسه B-1',
    operator: 'حسن رضایی',
    notes: 'تعدیل موجودی - کالای آسیب دیده',
  },
];

const movementTypes = [
  { value: 'in', label: 'ورود کالا', color: 'success' },
  { value: 'out', label: 'خروج کالا', color: 'error' },
  { value: 'adjustment', label: 'تعدیل موجودی', color: 'warning' },
  { value: 'transfer', label: 'انتقال', color: 'info' },
];

export const StockControl: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState<any>(null);
  const [newMovement, setNewMovement] = useState({
    productName: '',
    sku: '',
    type: 'in',
    quantity: '',
    date: '',
    reference: '',
    warehouse: '',
    location: '',
    operator: '',
    notes: '',
  });

  const handleAddMovement = () => {
    setSelectedMovement(null);
    setOpenDialog(true);
  };

  const handleEditMovement = (movement: any) => {
    setSelectedMovement(movement);
    setNewMovement({
      productName: movement.productName,
      sku: movement.sku,
      type: movement.type,
      quantity: movement.quantity.toString(),
      date: movement.date,
      reference: movement.reference,
      warehouse: movement.warehouse,
      location: movement.location,
      operator: movement.operator,
      notes: movement.notes,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedMovement(null);
    setNewMovement({
      productName: '',
      sku: '',
      type: 'in',
      quantity: '',
      date: '',
      reference: '',
      warehouse: '',
      location: '',
      operator: '',
      notes: '',
    });
  };

  const handleSaveMovement = () => {
    // در اینجا حرکت موجودی ذخیره می‌شود
    handleCloseDialog();
  };

  const getMovementTypeColor = (type: string) => {
    const movementType = movementTypes.find(t => t.value === type);
    return movementType ? movementType.color : 'default';
  };

  const getMovementTypeText = (type: string) => {
    const movementType = movementTypes.find(t => t.value === type);
    return movementType ? movementType.label : 'نامشخص';
  };

  const totalIn = mockStockMovements
    .filter(m => m.type === 'in')
    .reduce((sum, m) => sum + m.quantity, 0);

  const totalOut = Math.abs(mockStockMovements
    .filter(m => m.type === 'out')
    .reduce((sum, m) => sum + m.quantity, 0));

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            کنترل موجودی
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddMovement}
          >
            ثبت حرکت موجودی
          </Button>
        </Box>

        {/* خلاصه آمار */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {totalIn}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل ورودی
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error" gutterBottom>
                {totalOut}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل خروجی
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                {totalIn - totalOut}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                موجودی خالص
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>محصول</TableCell>
                <TableCell>نوع حرکت</TableCell>
                <TableCell align="right">تعداد</TableCell>
                <TableCell>تاریخ</TableCell>
                <TableCell>مرجع</TableCell>
                <TableCell>انبار</TableCell>
                <TableCell>محل</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockStockMovements.map((movement) => (
                <TableRow key={movement.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {movement.productName}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {movement.sku}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getMovementTypeText(movement.type)}
                      color={getMovementTypeColor(movement.type) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      color={movement.quantity >= 0 ? 'success.main' : 'error.main'}
                    >
                      {movement.quantity >= 0 ? '+' : ''}{movement.quantity}
                    </Typography>
                  </TableCell>
                  <TableCell>{movement.date}</TableCell>
                  <TableCell>{movement.reference}</TableCell>
                  <TableCell>{movement.warehouse}</TableCell>
                  <TableCell>{movement.location}</TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEditMovement(movement)}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleEditMovement(movement)}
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

        {/* Dialog برای ثبت حرکت موجودی */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedMovement ? 'ویرایش حرکت موجودی' : 'ثبت حرکت موجودی جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نام محصول"
                  value={newMovement.productName}
                  onChange={(e) => setNewMovement({ ...newMovement, productName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="SKU"
                  value={newMovement.sku}
                  onChange={(e) => setNewMovement({ ...newMovement, sku: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نوع حرکت</InputLabel>
                  <Select
                    value={newMovement.type}
                    label="نوع حرکت"
                    onChange={(e) => setNewMovement({ ...newMovement, type: e.target.value })}
                  >
                    {movementTypes.map((type) => (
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
                  label="تعداد"
                  type="number"
                  value={newMovement.quantity}
                  onChange={(e) => setNewMovement({ ...newMovement, quantity: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ"
                  type="date"
                  value={newMovement.date}
                  onChange={(e) => setNewMovement({ ...newMovement, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="شماره مرجع"
                  value={newMovement.reference}
                  onChange={(e) => setNewMovement({ ...newMovement, reference: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="انبار"
                  value={newMovement.warehouse}
                  onChange={(e) => setNewMovement({ ...newMovement, warehouse: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="محل در انبار"
                  value={newMovement.location}
                  onChange={(e) => setNewMovement({ ...newMovement, location: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="اپراتور"
                  value={newMovement.operator}
                  onChange={(e) => setNewMovement({ ...newMovement, operator: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توضیحات"
                  multiline
                  rows={3}
                  value={newMovement.notes}
                  onChange={(e) => setNewMovement({ ...newMovement, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveMovement} variant="contained">
              {selectedMovement ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 