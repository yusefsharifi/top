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
  Tabs,
  Tab,
} from '@mui/material';
import { 
  Download, 
  Print, 
  Email, 
  Assessment, 
  TrendingUp, 
  AccountBalance,
  Receipt,
  Payment,
} from '@mui/icons-material';

const mockFinancialReports = {
  incomeStatement: {
    revenue: 1250000,
    costOfGoods: 750000,
    grossProfit: 500000,
    operatingExpenses: 300000,
    operatingIncome: 200000,
    otherIncome: 15000,
    otherExpenses: 5000,
    netIncome: 210000,
  },
  balanceSheet: {
    assets: {
      currentAssets: 450000,
      fixedAssets: 800000,
      totalAssets: 1250000,
    },
    liabilities: {
      currentLiabilities: 300000,
      longTermLiabilities: 400000,
      totalLiabilities: 700000,
    },
    equity: {
      capital: 400000,
      retainedEarnings: 150000,
      totalEquity: 550000,
    },
  },
  cashFlow: {
    operatingActivities: 180000,
    investingActivities: -50000,
    financingActivities: -30000,
    netCashFlow: 100000,
  },
};

const reportTypes = [
  'صورت سود و زیان',
  'ترازنامه',
  'صورت جریان نقدی',
  'گزارش بودجه',
  'گزارش دارایی‌ها',
  'گزارش مطالبات',
  'گزارش بدهی‌ها',
];

const exportFormats = [
  'PDF',
  'Excel',
  'Word',
  'CSV',
];

export const FinancialReports: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState('');
  const [exportFormat, setExportFormat] = useState('PDF');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const handleGenerateReport = (reportType: string) => {
    setSelectedReport(reportType);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedReport('');
    setDateRange({ startDate: '', endDate: '' });
  };

  const handleExportReport = () => {
    // در اینجا گزارش صادر می‌شود
    handleCloseDialog();
  };

  const renderIncomeStatement = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        صورت سود و زیان
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell><strong>درآمد</strong></TableCell>
              <TableCell align="right">{mockFinancialReports.incomeStatement.revenue.toLocaleString()} تومان</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>هزینه کالای فروش رفته</TableCell>
              <TableCell align="right">({mockFinancialReports.incomeStatement.costOfGoods.toLocaleString()}) تومان</TableCell>
            </TableRow>
            <TableRow sx={{ backgroundColor: 'grey.100' }}>
              <TableCell><strong>سود ناخالص</strong></TableCell>
              <TableCell align="right"><strong>{mockFinancialReports.incomeStatement.grossProfit.toLocaleString()} تومان</strong></TableCell>
            </TableRow>
            <TableRow>
              <TableCell>هزینه‌های عملیاتی</TableCell>
              <TableCell align="right">({mockFinancialReports.incomeStatement.operatingExpenses.toLocaleString()}) تومان</TableCell>
            </TableRow>
            <TableRow sx={{ backgroundColor: 'grey.100' }}>
              <TableCell><strong>سود عملیاتی</strong></TableCell>
              <TableCell align="right"><strong>{mockFinancialReports.incomeStatement.operatingIncome.toLocaleString()} تومان</strong></TableCell>
            </TableRow>
            <TableRow>
              <TableCell>سایر درآمدها</TableCell>
              <TableCell align="right">{mockFinancialReports.incomeStatement.otherIncome.toLocaleString()} تومان</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>سایر هزینه‌ها</TableCell>
              <TableCell align="right">({mockFinancialReports.incomeStatement.otherExpenses.toLocaleString()}) تومان</TableCell>
            </TableRow>
            <TableRow sx={{ backgroundColor: 'primary.light', color: 'white' }}>
              <TableCell><strong>سود خالص</strong></TableCell>
              <TableCell align="right"><strong>{mockFinancialReports.incomeStatement.netIncome.toLocaleString()} تومان</strong></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderBalanceSheet = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        ترازنامه
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" gutterBottom>
            دارایی‌ها
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell>دارایی‌های جاری</TableCell>
                  <TableCell align="right">{mockFinancialReports.balanceSheet.assets.currentAssets.toLocaleString()} تومان</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>دارایی‌های ثابت</TableCell>
                  <TableCell align="right">{mockFinancialReports.balanceSheet.assets.fixedAssets.toLocaleString()} تومان</TableCell>
                </TableRow>
                <TableRow sx={{ backgroundColor: 'primary.light', color: 'white' }}>
                  <TableCell><strong>کل دارایی‌ها</strong></TableCell>
                  <TableCell align="right"><strong>{mockFinancialReports.balanceSheet.assets.totalAssets.toLocaleString()} تومان</strong></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" gutterBottom>
            بدهی‌ها و سرمایه
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell>بدهی‌های جاری</TableCell>
                  <TableCell align="right">{mockFinancialReports.balanceSheet.liabilities.currentLiabilities.toLocaleString()} تومان</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>بدهی‌های بلندمدت</TableCell>
                  <TableCell align="right">{mockFinancialReports.balanceSheet.liabilities.longTermLiabilities.toLocaleString()} تومان</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>سرمایه</TableCell>
                  <TableCell align="right">{mockFinancialReports.balanceSheet.equity.capital.toLocaleString()} تومان</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>سود انباشته</TableCell>
                  <TableCell align="right">{mockFinancialReports.balanceSheet.equity.retainedEarnings.toLocaleString()} تومان</TableCell>
                </TableRow>
                <TableRow sx={{ backgroundColor: 'primary.light', color: 'white' }}>
                  <TableCell><strong>کل بدهی‌ها و سرمایه</strong></TableCell>
                  <TableCell align="right"><strong>{(mockFinancialReports.balanceSheet.liabilities.totalLiabilities + mockFinancialReports.balanceSheet.equity.totalEquity).toLocaleString()} تومان</strong></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      </Grid>
    </Box>
  );

  const renderCashFlow = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        صورت جریان نقدی
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell><strong>فعالیت‌های عملیاتی</strong></TableCell>
              <TableCell align="right">{mockFinancialReports.cashFlow.operatingActivities.toLocaleString()} تومان</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>فعالیت‌های سرمایه‌گذاری</TableCell>
              <TableCell align="right">({Math.abs(mockFinancialReports.cashFlow.investingActivities).toLocaleString()}) تومان</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>فعالیت‌های تأمین مالی</TableCell>
              <TableCell align="right">({Math.abs(mockFinancialReports.cashFlow.financingActivities).toLocaleString()}) تومان</TableCell>
            </TableRow>
            <TableRow sx={{ backgroundColor: 'primary.light', color: 'white' }}>
              <TableCell><strong>جریان نقدی خالص</strong></TableCell>
              <TableCell align="right"><strong>{mockFinancialReports.cashFlow.netCashFlow.toLocaleString()} تومان</strong></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <Assessment sx={{ mr: 1 }} />
            گزارشات مالی
          </Typography>
        </Box>

        {/* کارت‌های گزارشات */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', cursor: 'pointer' }} onClick={() => handleGenerateReport('صورت سود و زیان')}>
              <Receipt color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6">صورت سود و زیان</Typography>
              <Typography variant="body2" color="textSecondary">
                گزارش درآمدها و هزینه‌ها
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', cursor: 'pointer' }} onClick={() => handleGenerateReport('ترازنامه')}>
              <AccountBalance color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6">ترازنامه</Typography>
              <Typography variant="body2" color="textSecondary">
                گزارش دارایی‌ها و بدهی‌ها
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', cursor: 'pointer' }} onClick={() => handleGenerateReport('صورت جریان نقدی')}>
              <TrendingUp color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6">جریان نقدی</Typography>
              <Typography variant="body2" color="textSecondary">
                گزارش جریان نقدی
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', cursor: 'pointer' }} onClick={() => handleGenerateReport('گزارش بودجه')}>
              <Payment color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6">گزارش بودجه</Typography>
              <Typography variant="body2" color="textSecondary">
                گزارش بودجه‌بندی
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* تب‌های گزارشات */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={selectedTab} onChange={handleTabChange}>
            <Tab label="صورت سود و زیان" />
            <Tab label="ترازنامه" />
            <Tab label="جریان نقدی" />
          </Tabs>
        </Box>

        {/* محتوای تب‌ها */}
        <Box sx={{ mt: 2 }}>
          {selectedTab === 0 && renderIncomeStatement()}
          {selectedTab === 1 && renderBalanceSheet()}
          {selectedTab === 2 && renderCashFlow()}
        </Box>

        {/* Dialog برای صادر کردن گزارش */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>صادر کردن گزارش: {selectedReport}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ شروع"
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ پایان"
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>فرمت صادر کردن</InputLabel>
                  <Select
                    value={exportFormat}
                    label="فرمت صادر کردن"
                    onChange={(e) => setExportFormat(e.target.value)}
                  >
                    {exportFormats.map((format) => (
                      <MenuItem key={format} value={format}>
                        {format}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" gap={2} justifyContent="center" mt={2}>
                  <Button
                    variant="contained"
                    startIcon={<Download />}
                    onClick={handleExportReport}
                  >
                    دانلود
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Print />}
                    onClick={handleExportReport}
                  >
                    چاپ
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Email />}
                    onClick={handleExportReport}
                  >
                    ارسال ایمیل
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 