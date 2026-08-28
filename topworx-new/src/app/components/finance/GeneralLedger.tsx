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
  Grid,
} from '@mui/material';
import { Add, AccountBalance } from '@mui/icons-material';

const mockLedgerEntries = [
  {
    id: 1,
    date: '2024-04-22',
    description: 'فروش محصول A',
    account: 'حساب‌های دریافتنی',
    debit: 50000,
    credit: 0,
    balance: 50000,
  },
  {
    id: 2,
    date: '2024-04-22',
    description: 'فروش محصول A',
    account: 'فروش',
    debit: 0,
    credit: 50000,
    balance: -50000,
  },
  {
    id: 3,
    date: '2024-04-21',
    description: 'خرید مواد اولیه',
    account: 'موجودی کالا',
    debit: 30000,
    credit: 0,
    balance: 30000,
  },
  {
    id: 4,
    date: '2024-04-21',
    description: 'خرید مواد اولیه',
    account: 'حساب‌های پرداختنی',
    debit: 0,
    credit: 30000,
    balance: -30000,
  },
];

const accountTypes = [
  'دارایی‌ها',
  'بدهی‌ها',
  'سرمایه',
  'درآمد',
  'هزینه',
];

export const GeneralLedger: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [newEntry, setNewEntry] = useState({
    date: '',
    description: '',
    account: '',
    debit: '',
    credit: '',
  });

  const handleAddEntry = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewEntry({
      date: '',
      description: '',
      account: '',
      debit: '',
      credit: '',
    });
  };

  const handleSaveEntry = () => {
    // در اینجا تراکنش جدید ذخیره می‌شود
    handleCloseDialog();
  };

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <AccountBalance sx={{ mr: 1 }} />
            دفتر کل عمومی
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddEntry}
          >
            ثبت تراکنش جدید
          </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>تاریخ</TableCell>
                <TableCell>شرح</TableCell>
                <TableCell>حساب</TableCell>
                <TableCell align="right">بدهکار</TableCell>
                <TableCell align="right">بستانکار</TableCell>
                <TableCell align="right">مانده</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockLedgerEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>{entry.date}</TableCell>
                  <TableCell>{entry.description}</TableCell>
                  <TableCell>{entry.account}</TableCell>
                  <TableCell align="right">
                    {entry.debit > 0 ? entry.debit.toLocaleString() : '-'}
                  </TableCell>
                  <TableCell align="right">
                    {entry.credit > 0 ? entry.credit.toLocaleString() : '-'}
                  </TableCell>
                  <TableCell 
                    align="right"
                    sx={{
                      color: entry.balance >= 0 ? 'success.main' : 'error.main',
                    }}
                  >
                    {Math.abs(entry.balance).toLocaleString()}
                    {entry.balance < 0 ? ' (CR)' : ' (DR)'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Dialog برای ثبت تراکنش جدید */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>ثبت تراکنش جدید</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ"
                  type="date"
                  value={newEntry.date}
                  onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نوع حساب</InputLabel>
                  <Select
                    value={newEntry.account}
                    label="نوع حساب"
                    onChange={(e) => setNewEntry({ ...newEntry, account: e.target.value })}
                  >
                    {accountTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="شرح تراکنش"
                  multiline
                  rows={3}
                  value={newEntry.description}
                  onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="مبلغ بدهکار"
                  type="number"
                  value={newEntry.debit}
                  onChange={(e) => setNewEntry({ ...newEntry, debit: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="مبلغ بستانکار"
                  type="number"
                  value={newEntry.credit}
                  onChange={(e) => setNewEntry({ ...newEntry, credit: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveEntry} variant="contained">
              ثبت تراکنش
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 