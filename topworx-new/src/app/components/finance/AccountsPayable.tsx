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
import { Add, Payment, Email, Phone, Receipt } from '@mui/icons-material';

const mockPayables = [
  {
    id: 1,
    supplier: 'تأمین‌کننده A',
    invoiceNumber: 'SUP-001',
    amount: 45000,
    dueDate: '2024-05-10',
    status: 'overdue',
    daysOverdue: 12,
    contact: '+98-912-123-4570',
    email: 'accounts@suppliera.com',
    category: 'مواد اولیه',
  },
  {
    id: 2,
    supplier: 'تأمین‌کننده B',
    invoiceNumber: 'SUP-002',
    amount: 80000,
    dueDate: '2024-05-25',
    status: 'pending',
    daysOverdue: 0,
    contact: '+98-912-123-4571',
    email: 'finance@supplierb.com',
    category: 'تجهیزات',
  },
  {
    id: 3,
    supplier: 'تأمین‌کننده C',
    invoiceNumber: 'SUP-003',
    amount: 25000,
    dueDate: '2024-04-28',
    status: 'paid',
    daysOverdue: 0,
    contact: '+98-912-123-4572',
    email: 'payments@supplierc.com',
    category: 'خدمات',
  },
];

export const AccountsPayable: React.FC = () => {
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

  const totalPayables = mockPayables.reduce((sum, item) => sum + item.amount, 0);
  const overdueAmount = mockPayables
    .filter(item => item.status === 'overdue')
    .reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            حساب‌های پرداختنی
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
              <Typography variant="h6" color="error">
                {totalPayables.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل بدهی‌ها
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error">
                {overdueAmount.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                بدهی‌های معوق
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {mockPayables.filter(item => item.status === 'paid').length}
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
                <TableCell>تأمین‌کننده</TableCell>
                <TableCell>شماره فاکتور</TableCell>
                <TableCell>دسته‌بندی</TableCell>
                <TableCell align="right">مبلغ</TableCell>
                <TableCell>تاریخ سررسید</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>روزهای معوق</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockPayables.map((payable) => (
                <TableRow key={payable.id}>
                  <TableCell>{payable.supplier}</TableCell>
                  <TableCell>{payable.invoiceNumber}</TableCell>
                  <TableCell>{payable.category}</TableCell>
                  <TableCell align="right">
                    {payable.amount.toLocaleString()} تومان
                  </TableCell>
                  <TableCell>{payable.dueDate}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusText(payable.status)}
                      color={getStatusColor(payable.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {payable.daysOverdue > 0 ? `${payable.daysOverdue} روز` : '-'}
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleContact(payable)}
                      >
                        <Payment />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="info"
                        onClick={() => handleContact(payable)}
                      >
                        <Email />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="secondary"
                        onClick={() => handleContact(payable)}
                      >
                        <Phone />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => handleContact(payable)}
                      >
                        <Receipt />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dialog برای تماس با تأمین‌کننده */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>تماس با تأمین‌کننده</DialogTitle>
          <DialogContent>
            {selectedInvoice && (
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    {selectedInvoice.supplier}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    شماره فاکتور: {selectedInvoice.invoiceNumber}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    دسته‌بندی: {selectedInvoice.category}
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
                    placeholder="پیام خود را برای هماهنگی پرداخت بنویسید..."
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