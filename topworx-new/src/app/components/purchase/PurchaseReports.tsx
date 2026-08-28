import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  FormControl,
  InputLabel,
  Select,
  Chip
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { faIR } from 'date-fns/locale';
import { usePurchaseOrders, usePurchaseRequests, usePurchaseInvoices } from '../../../api/procurement';

export const PurchaseReports: React.FC = () => {
  const [reportType, setReportType] = useState('orders');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [status, setStatus] = useState('');

  const { data: orders = [] } = usePurchaseOrders();
  const { data: requests = [] } = usePurchaseRequests();
  const { data: invoices = [] } = usePurchaseInvoices();

  const generateReport = () => {
    // فیلتر کردن داده‌ها بر اساس تاریخ و وضعیت
    let filteredData: any[] = [];
    
    switch (reportType) {
      case 'orders':
        filteredData = orders.filter(order => {
          const orderDate = new Date(order.orderDate);
          const matchesDate = (!startDate || orderDate >= startDate) && 
                             (!endDate || orderDate <= endDate);
          const matchesStatus = !status || order.status === status;
          return matchesDate && matchesStatus;
        });
        break;
      case 'requests':
        filteredData = requests.filter(request => {
          const requestDate = new Date(request.requestDate);
          const matchesDate = (!startDate || requestDate >= startDate) && 
                             (!endDate || requestDate <= endDate);
          const matchesStatus = !status || request.status === status;
          return matchesDate && matchesStatus;
        });
        break;
      case 'invoices':
        filteredData = invoices.filter(invoice => {
          const dueDate = new Date(invoice.dueDate);
          const matchesDate = (!startDate || dueDate >= startDate) && 
                             (!endDate || dueDate <= endDate);
          const matchesStatus = !status || invoice.status === status;
          return matchesDate && matchesStatus;
        });
        break;
    }

    return filteredData;
  };

  const reportData = generateReport();

  const getStatusOptions = () => {
    switch (reportType) {
      case 'orders':
        return ['در انتظار تأیید', 'تأیید شده', 'ارسال شده', 'دریافت شده', 'لغو شده'];
      case 'requests':
        return ['در انتظار بررسی', 'تأیید شده', 'رد شده', 'در حال خرید', 'تکمیل شده'];
      case 'invoices':
        return ['در انتظار پرداخت', 'پرداخت شده', 'تأخیر'];
      default:
        return [];
    }
  };

  const renderTable = () => {
    switch (reportType) {
      case 'orders':
        return (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>شماره سفارش</TableCell>
                  <TableCell>تأمین‌کننده</TableCell>
                  <TableCell>تاریخ سفارش</TableCell>
                  <TableCell>مبلغ نهایی</TableCell>
                  <TableCell>وضعیت</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reportData.map((order: any) => (
                  <TableRow key={order.id}>
                    <TableCell>{order.orderNumber}</TableCell>
                    <TableCell>{order.supplierName}</TableCell>
                    <TableCell>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                    <TableCell>{order.finalAmount.toLocaleString()} تومان</TableCell>
                    <TableCell>
                      <Chip 
                        label={order.status} 
                        color={
                          order.status === 'دریافت شده' ? 'success' :
                          order.status === 'لغو شده' ? 'error' :
                          'primary'
                        }
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        );

      case 'requests':
        return (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>شماره درخواست</TableCell>
                  <TableCell>دپارتمان</TableCell>
                  <TableCell>تاریخ درخواست</TableCell>
                  <TableCell>اولویت</TableCell>
                  <TableCell>وضعیت</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reportData.map((request: any) => (
                  <TableRow key={request.id}>
                    <TableCell>{request.requestNumber}</TableCell>
                    <TableCell>{request.department}</TableCell>
                    <TableCell>{new Date(request.requestDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Chip 
                        label={request.priority} 
                        color={
                          request.priority === 'فوری' ? 'error' :
                          request.priority === 'زیاد' ? 'warning' :
                          'primary'
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={request.status} 
                        color={
                          request.status === 'تکمیل شده' ? 'success' :
                          request.status === 'رد شده' ? 'error' :
                          'primary'
                        }
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        );

      case 'invoices':
        return (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>شماره فاکتور</TableCell>
                  <TableCell>تأمین‌کننده</TableCell>
                  <TableCell>تاریخ سررسید</TableCell>
                  <TableCell>مبلغ کل</TableCell>
                  <TableCell>وضعیت</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reportData.map((invoice: any) => (
                  <TableRow key={invoice.id}>
                    <TableCell>{invoice.invoiceNumber}</TableCell>
                    <TableCell>{invoice.supplierName}</TableCell>
                    <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                    <TableCell>{invoice.totalAmount.toLocaleString()} تومان</TableCell>
                    <TableCell>
                      <Chip 
                        label={invoice.status} 
                        color={
                          invoice.status === 'پرداخت شده' ? 'success' :
                          invoice.status === 'تأخیر' ? 'error' :
                          'warning'
                        }
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        );

      default:
        return null;
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" sx={{ mb: 3 }}>
          گزارشات تدارکات و خرید
        </Typography>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={3}>
                <FormControl fullWidth>
                  <InputLabel>نوع گزارش</InputLabel>
                  <Select
                    value={reportType}
                    label="نوع گزارش"
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <MenuItem value="orders">گزارش سفارشات</MenuItem>
                    <MenuItem value="requests">گزارش درخواست‌ها</MenuItem>
                    <MenuItem value="invoices">گزارش فاکتورها</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={2}>
                <DatePicker
                  label="از تاریخ"
                  value={startDate}
                  onChange={setStartDate}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12} sm={2}>
                <DatePicker
                  label="تا تاریخ"
                  value={endDate}
                  onChange={setEndDate}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <FormControl fullWidth>
                  <InputLabel>وضعیت</InputLabel>
                  <Select
                    value={status}
                    label="وضعیت"
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <MenuItem value="">همه</MenuItem>
                    {getStatusOptions().map(option => (
                      <MenuItem key={option} value={option}>{option}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={2}>
                <Button variant="contained" fullWidth>
                  تولید گزارش
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              نتایج گزارش ({reportData.length} مورد)
            </Typography>
            {renderTable()}
          </CardContent>
        </Card>
      </Box>
    </LocalizationProvider>
  );
}; 