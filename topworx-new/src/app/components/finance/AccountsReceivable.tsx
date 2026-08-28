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
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
} from '@mui/material';
import { Add, Payment, Email, Phone } from '@mui/icons-material';

const mockReceivables = [
  {
    id: 1,
    customer: 'شرکت ABC',
    invoiceNumber: 'INV-001',
    amount: 50000,
    dueDate: '2024-05-15',
    status: 'overdue',
    daysOverdue: 7,
    contact: '+98-912-123-4567',
    email: 'finance@abc.com',
  },
  {
    id: 2,
    customer: 'شرکت XYZ',
    invoiceNumber: 'INV-002',
    amount: 75000,
    dueDate: '2024-05-20',
    status: 'pending',
    daysOverdue: 0,
    contact: '+98-912-123-4568',
    email: 'accounting@xyz.com',
  },
  {
    id: 3,
    customer: 'شرکت DEF',
    invoiceNumber: 'INV-003',
    amount: 30000,
    dueDate: '2024-04-30',
    status: 'paid',
    daysOverdue: 0,
    contact: '+98-912-123-4569',
    email: 'payments@def.com',
  },
];

export const AccountsReceivable: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'overdue':
        return 'error';
      case 'pending':
        return 'warning';
      case 'paid':
        return 'success';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'overdue':
        return 'معوق';
      case 'pending':
        return 'در انتظار';
      case 'paid':
        return 'پرداخت شده';
      default:
        return 'نامشخص';
    }
  };

  const handleContact = (invoice: any) => {
    setSelectedInvoice(invoice);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedInvoice(null);
  };

  const totalReceivables = mockReceivables.reduce((sum, item) => sum + item.amount, 0);
  const overdueAmount = mockReceivables
    .filter(item => item.status === 'overdue')
    .reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            حساب‌های دریافتنی
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
          >
            فاکتور جدید
          </Button>
        </Box>

        {/* خلاصه آماری */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {totalReceivables.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل مطالبات
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error">
                {overdueAmount.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                مطالبات معوق
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {mockReceivables.filter(item => item.status === 'paid').length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                فاکتورهای پرداخت شده
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>مشتری</TableCell>
                <TableCell>شماره فاکتور</TableCell>
                <TableCell align="right">مبلغ</TableCell>
                <TableCell>تاریخ سررسید</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>روزهای معوق</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockReceivables.map((receivable) => (
                <TableRow key={receivable.id}>
                  <TableCell>{receivable.customer}</TableCell>
                  <TableCell>{receivable.invoiceNumber}</TableCell>
                  <TableCell align="right">
                    {receivable.amount.toLocaleString()} تومان
                  </TableCell>
                  <TableCell>{receivable.dueDate}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusText(receivable.status)}
                      color={getStatusColor(receivable.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {receivable.daysOverdue > 0 ? `${receivable.daysOverdue} روز` : '-'}
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleContact(receivable)}
                      >
                        <Payment />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="info"
                        onClick={() => handleContact(receivable)}
                      >
                        <Email />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="secondary"
                        onClick={() => handleContact(receivable)}
                      >
                        <Phone />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dialog برای تماس با مشتری */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>تماس با مشتری</DialogTitle>
          <DialogContent>
            {selectedInvoice && (
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    {selectedInvoice.customer}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    شماره فاکتور: {selectedInvoice.invoiceNumber}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="شماره تماس"
                    value={selectedInvoice.contact}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="ایمیل"
                    value={selectedInvoice.email}
                    InputProps={{ readOnly: true }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="پیام"
                    multiline
                    rows={4}
                    placeholder="پیام خود را برای یادآوری پرداخت بنویسید..."
                  />
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button variant="contained" color="primary">
              ارسال پیام
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 