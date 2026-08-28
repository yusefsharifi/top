import React, { useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Divider,
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AccountBalance as AccountBalanceIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

interface Account {
  id: number;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  category: string;
  balance: number;
  status: 'active' | 'inactive';
}

const Accounts: React.FC = () => {
  const { t } = useTranslation();
  const [accounts, setAccounts] = useState<Account[]>([
    {
      id: 1,
      code: '1001',
      name: 'صندوق',
      type: 'asset',
      category: 'دارایی‌های جاری',
      balance: 50000000,
      status: 'active',
    },
    {
      id: 2,
      code: '2001',
      name: 'حساب‌های پرداختنی',
      type: 'liability',
      category: 'بدهی‌های جاری',
      balance: 25000000,
      status: 'active',
    },
  ]);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState<Partial<Account>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handleOpenDialog = (account?: Account) => {
    if (account) {
      setFormData(account);
      setEditingId(account.id);
    } else {
      setFormData({});
      setEditingId(null);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({});
    setEditingId(null);
  };

  const handleSubmit = () => {
    if (editingId) {
      setAccounts(accounts.map(acc =>
        acc.id === editingId ? { ...acc, ...formData } : acc
      ));
    } else {
      const newAccount: Account = {
        ...formData as Account,
        id: accounts.length + 1,
      };
      setAccounts([...accounts, newAccount]);
    }
    handleCloseDialog();
  };

  const handleDeleteClick = (id: number) => {
    setDeleteId(id);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (deleteId) {
      setAccounts(accounts.filter(acc => acc.id !== deleteId));
      setDeleteConfirmOpen(false);
      setDeleteId(null);
    }
  };

  const calculateTotals = () => {
    const totals = {
      assets: accounts.filter(a => a.type === 'asset').reduce((sum, acc) => sum + acc.balance, 0),
      liabilities: accounts.filter(a => a.type === 'liability').reduce((sum, acc) => sum + acc.balance, 0),
      equity: accounts.filter(a => a.type === 'equity').reduce((sum, acc) => sum + acc.balance, 0),
      revenue: accounts.filter(a => a.type === 'revenue').reduce((sum, acc) => sum + acc.balance, 0),
      expenses: accounts.filter(a => a.type === 'expense').reduce((sum, acc) => sum + acc.balance, 0),
    };
    
    return {
      ...totals,
      netWorth: totals.assets - totals.liabilities,
      netIncome: totals.revenue - totals.expenses,
    };
  };

  const totals = calculateTotals();

  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = 
      account.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || account.type === filterType;
    
    return matchesSearch && matchesType;
  });

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">{t('accounting.accounts')}</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          {t('common.add')}
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Box display="flex" gap={2} mb={2}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder={t('common.search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>{t('common.type')}</InputLabel>
                <Select
                  value={filterType}
                  label={t('common.type')}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">{t('accounting.accountTypes.all')}</MenuItem>
                  <MenuItem value="asset">{t('accounting.accountTypes.asset')}</MenuItem>
                  <MenuItem value="liability">{t('accounting.accountTypes.liability')}</MenuItem>
                  <MenuItem value="equity">{t('accounting.accountTypes.equity')}</MenuItem>
                  <MenuItem value="revenue">{t('accounting.accountTypes.revenue')}</MenuItem>
                  <MenuItem value="expense">{t('accounting.accountTypes.expense')}</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>{t('common.code')}</TableCell>
                    <TableCell>{t('common.name')}</TableCell>
                    <TableCell>{t('common.type')}</TableCell>
                    <TableCell>{t('common.category')}</TableCell>
                    <TableCell align="right">{t('common.balance')}</TableCell>
                    <TableCell>{t('common.status')}</TableCell>
                    <TableCell>{t('common.actions')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAccounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell>{account.code}</TableCell>
                      <TableCell>{account.name}</TableCell>
                      <TableCell>
                        <Chip
                          label={t(`accounting.accountTypes.${account.type}`)}
                          color={account.type === 'asset' ? 'success' :
                                 account.type === 'liability' ? 'error' :
                                 account.type === 'equity' ? 'info' :
                                 account.type === 'revenue' ? 'primary' : 'warning'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{account.category}</TableCell>
                      <TableCell align="right">
                        {new Intl.NumberFormat('fa-IR').format(account.balance)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={t(`accounting.accountStatus.${account.status}`)}
                          color={account.status === 'active' ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleOpenDialog(account)} size="small">
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteClick(account.id)} size="small">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader
              title={t('accounting.accountSummary')}
              avatar={<AccountBalanceIcon />}
            />
            <CardContent>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" justifyContent="space-between">
                  <Typography>{t('accounting.totalAssets')}:</Typography>
                  <Typography>
                    {new Intl.NumberFormat('fa-IR').format(totals.assets)}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography>{t('accounting.totalLiabilities')}:</Typography>
                  <Typography>
                    {new Intl.NumberFormat('fa-IR').format(totals.liabilities)}
                  </Typography>
                </Box>
                <Divider />
                <Box display="flex" justifyContent="space-between">
                  <Typography>{t('accounting.netWorth')}:</Typography>
                  <Typography>
                    {new Intl.NumberFormat('fa-IR').format(totals.netWorth)}
                  </Typography>
                </Box>
                <Divider />
                <Box display="flex" justifyContent="space-between">
                  <Typography>{t('accounting.totalRevenue')}:</Typography>
                  <Typography>
                    {new Intl.NumberFormat('fa-IR').format(totals.revenue)}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography>{t('accounting.totalExpenses')}:</Typography>
                  <Typography>
                    {new Intl.NumberFormat('fa-IR').format(totals.expenses)}
                  </Typography>
                </Box>
                <Divider />
                <Box display="flex" justifyContent="space-between">
                  <Typography>{t('accounting.netIncome')}:</Typography>
                  <Typography>
                    {new Intl.NumberFormat('fa-IR').format(totals.netIncome)}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>
          {editingId ? t('common.edit') : t('common.add')}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} py={2}>
            <TextField
              label={t('common.code')}
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              fullWidth
            />
            <TextField
              label={t('common.name')}
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel>{t('common.type')}</InputLabel>
              <Select
                value={formData.type || ''}
                label={t('common.type')}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as Account['type'] })}
              >
                <MenuItem value="asset">دارایی</MenuItem>
                <MenuItem value="liability">بدهی</MenuItem>
                <MenuItem value="equity">سرمایه</MenuItem>
                <MenuItem value="revenue">درآمد</MenuItem>
                <MenuItem value="expense">هزینه</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label={t('common.category')}
              value={formData.category || ''}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              fullWidth
            />
            <TextField
              label={t('common.balance')}
              type="number"
              value={formData.balance || ''}
              onChange={(e) => setFormData({ ...formData, balance: Number(e.target.value) })}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel>{t('common.status')}</InputLabel>
              <Select
                value={formData.status || ''}
                label={t('common.status')}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as Account['status'] })}
              >
                <MenuItem value="active">{t('accounting.accountStatus.active')}</MenuItem>
                <MenuItem value="inactive">{t('accounting.accountStatus.inactive')}</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>{t('common.cancel')}</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>{t('common.delete')}</DialogTitle>
        <DialogContent>
          <Typography>
            {t('accounting.confirmDelete')}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            {t('common.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Accounts; 