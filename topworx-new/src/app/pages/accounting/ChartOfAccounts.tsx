import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Alert,
  Snackbar,
  CircularProgress,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  AccountTree as AccountTreeIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { ChartOfAccountsTable } from '../../components/accounting/ChartOfAccountsTable';
import { ChartOfAccountsForm } from '../../components/accounting/ChartOfAccountsForm';
import { ChartOfAccountsFormData, ChartOfAccounts, AccountingFilters, AccountingStats } from '../../../types/accounting';
import { accountingApi } from '../../../api/accounting';
import { useAuth } from '../../../core/auth/AuthContext';

export const ChartOfAccountsPage: React.FC = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<ChartOfAccounts[]>([]);
  const [parentAccounts, setParentAccounts] = useState<ChartOfAccounts[]>([]);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<ChartOfAccounts | null>(null);
  const [filters, setFilters] = useState<AccountingFilters>({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(25);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({ open: false, message: '', severity: 'info' });
  const [stats, setStats] = useState<{
    totalAccounts: number;
    activeAccounts: number;
    assetAccounts: number;
    liabilityAccounts: number;
    equityAccounts: number;
    revenueAccounts: number;
    expenseAccounts: number;
  }>({
    totalAccounts: 0,
    activeAccounts: 0,
    assetAccounts: 0,
    liabilityAccounts: 0,
    equityAccounts: 0,
    revenueAccounts: 0,
    expenseAccounts: 0,
  });

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const response = await accountingApi.chartOfAccounts.getAll({
        ...filters,
        page: page + 1,
        limit,
      });
      setAccounts(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error('Error loading accounts:', error);
      showSnackbar('خطا در بارگذاری حساب‌ها', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadParentAccounts = async () => {
    try {
      const response = await accountingApi.chartOfAccounts.getTree();
      setParentAccounts(response.data || []);
    } catch (error) {
      console.error('Error loading parent accounts:', error);
    }
  };

  const loadStats = async () => {
    try {
      const allAccounts = await accountingApi.chartOfAccounts.getAll({ limit: 1000 });
      const accountsData = allAccounts.data;
      
      setStats({
        totalAccounts: accountsData.length,
        activeAccounts: accountsData.filter(acc => acc.is_active).length,
        assetAccounts: accountsData.filter(acc => acc.type === 'asset').length,
        liabilityAccounts: accountsData.filter(acc => acc.type === 'liability').length,
        equityAccounts: accountsData.filter(acc => acc.type === 'equity').length,
        revenueAccounts: accountsData.filter(acc => acc.type === 'revenue').length,
        expenseAccounts: accountsData.filter(acc => acc.type === 'expense').length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  useEffect(() => {
    loadAccounts();
    loadParentAccounts();
    loadStats();
  }, [filters, page, limit]);

  const handleAdd = () => {
    setSelectedAccount(null);
    setFormOpen(true);
  };

  const handleEdit = (account: ChartOfAccounts) => {
    setSelectedAccount(account);
    setFormOpen(true);
  };

  const handleDelete = async (account: ChartOfAccounts) => {
    if (!confirm(`آیا از حذف حساب "${account.name}" اطمینان دارید؟`)) {
      return;
    }

    try {
      await accountingApi.chartOfAccounts.delete(account.id);
      showSnackbar('حساب با موفقیت حذف شد', 'success');
      loadAccounts();
      loadStats();
    } catch (error) {
      console.error('Error deleting account:', error);
      showSnackbar('خطا در حذف حساب', 'error');
    }
  };

  const handleView = (account: ChartOfAccounts) => {
    // TODO: Implement detailed view
    showSnackbar(`مشاهده حساب: ${account.name}`, 'info');
  };

  const handleSubmit = async (data: ChartOfAccountsFormData) => {
    try {
      if (selectedAccount) {
        await accountingApi.chartOfAccounts.update(selectedAccount.id, data);
        showSnackbar('حساب با موفقیت ویرایش شد', 'success');
      } else {
        await accountingApi.chartOfAccounts.create(data);
        showSnackbar('حساب با موفقیت ایجاد شد', 'success');
      }
      setFormOpen(false);
      loadAccounts();
      loadParentAccounts();
      loadStats();
    } catch (error) {
      console.error('Error saving account:', error);
      showSnackbar('خطا در ذخیره حساب', 'error');
    }
  };

  const handleFiltersChange = (newFilters: AccountingFilters) => {
    setFilters(newFilters);
    setPage(0);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(0);
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleRefresh = () => {
    loadAccounts();
    loadStats();
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <AccountTreeIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          <Box>
            <Typography variant="h4" component="h1">
              حساب‌های کل
            </Typography>
            <Typography variant="body2" color="text.secondary">
              مدیریت ساختار حساب‌های کل و کدینگ حسابداری
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="بارگذاری مجدد">
            <IconButton onClick={handleRefresh} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            disabled={loading}
          >
            افزودن حساب
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AccountBalanceIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {stats.totalAccounts}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل حساب‌ها
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TrendingUpIcon sx={{ fontSize: 32, color: 'success.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {stats.activeAccounts}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    حساب‌های فعال
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AccountTreeIcon sx={{ fontSize: 32, color: 'info.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {stats.assetAccounts}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    حساب‌های دارایی
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TrendingDownIcon sx={{ fontSize: 32, color: 'warning.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {stats.liabilityAccounts}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    حساب‌های بدهی
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Account Type Summary */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          خلاصه انواع حساب
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            label={`سرمایه: ${stats.equityAccounts}`}
            color="primary"
            variant="outlined"
          />
          <Chip
            label={`درآمد: ${stats.revenueAccounts}`}
            color="success"
            variant="outlined"
          />
          <Chip
            label={`هزینه: ${stats.expenseAccounts}`}
            color="error"
            variant="outlined"
          />
        </Box>
      </Paper>

      {/* Main Table */}
      <Paper sx={{ width: '100%' }}>
        <ChartOfAccountsTable
          accounts={accounts}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
          onAdd={handleAdd}
          onFiltersChange={handleFiltersChange}
          total={total}
          page={page}
          limit={limit}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          userRole={user?.role}
        />
      </Paper>

      {/* Form Dialog */}
      <ChartOfAccountsForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        account={selectedAccount}
        parentAccounts={parentAccounts}
        loading={loading}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}; 