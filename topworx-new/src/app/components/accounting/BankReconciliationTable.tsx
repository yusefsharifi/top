import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Typography,
  Box,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Tooltip,
  TablePagination,
  TableSortLabel,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Grid,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  Sync as SyncIcon,
  AccountBalance as AccountBalanceIcon,
} from '@mui/icons-material';
import { BankReconciliation, AccountingFilters } from '../../../types/accounting';

interface BankReconciliationTableProps {
  reconciliations: BankReconciliation[];
  loading?: boolean;
  onEdit: (reconciliation: BankReconciliation) => void;
  onDelete: (reconciliation: BankReconciliation) => void;
  onView: (reconciliation: BankReconciliation) => void;
  onAdd: () => void;
  onComplete: (reconciliation: BankReconciliation) => void;
  onFiltersChange: (filters: AccountingFilters) => void;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  userRole?: string;
}

const statusColors = {
  draft: 'default',
  completed: 'success',
} as const;

const statusLabels = {
  draft: 'پیش‌نویس',
  completed: 'تکمیل شده',
};

export const BankReconciliationTable: React.FC<BankReconciliationTableProps> = ({
  reconciliations,
  loading = false,
  onEdit,
  onDelete,
  onView,
  onAdd,
  onComplete,
  onFiltersChange,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  userRole,
}) => {
  const [filters, setFilters] = useState<AccountingFilters>({
    status: '',
    search: '',
  });
  const [sortField, setSortField] = useState<keyof BankReconciliation>('period_start');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedReconciliation, setSelectedReconciliation] = useState<BankReconciliation | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const handleSort = (field: keyof BankReconciliation) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleFilterChange = (key: keyof AccountingFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleViewDetails = (reconciliation: BankReconciliation) => {
    setSelectedReconciliation(reconciliation);
    setDetailsDialogOpen(true);
  };

  const sortedReconciliations = useMemo(() => {
    return [...reconciliations].sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });
  }, [reconciliations, sortField, sortDirection]);

  const canEdit = userRole === 'admin' || userRole === 'accountant';
  const canDelete = userRole === 'admin';
  const canComplete = userRole === 'admin' || userRole === 'accountant';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  return (
    <>
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        {/* Filters */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
            <TextField
              label="جستجو"
              size="small"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              sx={{ minWidth: 200 }}
              placeholder="نام حساب بانکی..."
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>وضعیت</InputLabel>
              <Select
                value={filters.status}
                label="وضعیت"
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <MenuItem value="">همه</MenuItem>
                <MenuItem value="draft">پیش‌نویس</MenuItem>
                <MenuItem value="completed">تکمیل شده</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ flexGrow: 1 }} />
            <Tooltip title="افزودن تطبیق جدید">
              <IconButton color="primary" onClick={onAdd}>
                <AddIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Table */}
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>حساب بانکی</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortField === 'period_start'}
                    direction={sortField === 'period_start' ? sortDirection : 'asc'}
                    onClick={() => handleSort('period_start')}
                  >
                    دوره شروع
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortField === 'period_end'}
                    direction={sortField === 'period_end' ? sortDirection : 'asc'}
                    onClick={() => handleSort('period_end')}
                  >
                    دوره پایان
                  </TableSortLabel>
                </TableCell>
                <TableCell align="right">موجودی کتاب</TableCell>
                <TableCell align="right">موجودی بانک</TableCell>
                <TableCell align="right">تفاوت</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortField === 'created_at'}
                    direction={sortField === 'created_at' ? sortDirection : 'asc'}
                    onClick={() => handleSort('created_at')}
                  >
                    تاریخ ایجاد
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center">عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    <Typography>در حال بارگذاری...</Typography>
                  </TableCell>
                </TableRow>
              ) : sortedReconciliations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    <Typography>هیچ تطبیقی یافت نشد</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                sortedReconciliations.map((reconciliation) => (
                  <TableRow key={reconciliation.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AccountBalanceIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" fontWeight="medium">
                          {reconciliation.bank_account_name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(reconciliation.period_start)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(reconciliation.period_end)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(reconciliation.book_balance)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(reconciliation.bank_balance)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography 
                        variant="body2" 
                        fontFamily="monospace"
                        color={Math.abs(reconciliation.difference) < 0.01 ? 'success.main' : 'error.main'}
                        fontWeight="medium"
                      >
                        {formatCurrency(reconciliation.difference)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={statusLabels[reconciliation.status]}
                        color={statusColors[reconciliation.status]}
                        size="small"
                        icon={reconciliation.status === 'completed' ? <CheckCircleIcon /> : <SyncIcon />}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(reconciliation.created_at)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="مشاهده جزئیات">
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleViewDetails(reconciliation)}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        {canEdit && reconciliation.status === 'draft' && (
                          <Tooltip title="ویرایش">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => onEdit(reconciliation)}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canComplete && reconciliation.status === 'draft' && (
                          <Tooltip title="تکمیل تطبیق">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => onComplete(reconciliation)}
                            >
                              <CheckCircleIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canDelete && reconciliation.status === 'draft' && (
                          <Tooltip title="حذف">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => onDelete(reconciliation)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => onPageChange(newPage)}
          rowsPerPage={limit}
          onRowsPerPageChange={(e) => onLimitChange(parseInt(e.target.value, 10))}
          rowsPerPageOptions={[10, 25, 50, 100]}
          labelRowsPerPage="تعداد در صفحه:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} از ${count !== -1 ? count : `بیش از ${to}`}`
          }
        />
      </Paper>

      {/* Details Dialog */}
      <Dialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6">
            جزئیات تطبیق {selectedReconciliation?.bank_account_name}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedReconciliation && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    حساب بانکی
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedReconciliation.bank_account_name}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    وضعیت
                  </Typography>
                  <Chip
                    label={statusLabels[selectedReconciliation.status]}
                    color={statusColors[selectedReconciliation.status]}
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    دوره شروع
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(selectedReconciliation.period_start)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    دوره پایان
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(selectedReconciliation.period_end)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    موجودی اولیه
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatCurrency(selectedReconciliation.opening_balance)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    موجودی نهایی
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatCurrency(selectedReconciliation.closing_balance)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    موجودی کتاب
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatCurrency(selectedReconciliation.book_balance)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    موجودی بانک
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatCurrency(selectedReconciliation.bank_balance)}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تفاوت
                  </Typography>
                  <Typography 
                    variant="h6" 
                    color={Math.abs(selectedReconciliation.difference) < 0.01 ? 'success.main' : 'error.main'}
                    sx={{ mb: 2 }}
                  >
                    {formatCurrency(selectedReconciliation.difference)}
                  </Typography>
                </Grid>
                {selectedReconciliation.status === 'completed' && (
                  <Grid item xs={12}>
                    <Alert severity="success">
                      این تطبیق در تاریخ {selectedReconciliation.completed_at && formatDate(selectedReconciliation.completed_at)} تکمیل شده است.
                    </Alert>
                  </Grid>
                )}
                {Math.abs(selectedReconciliation.difference) >= 0.01 && (
                  <Grid item xs={12}>
                    <Alert severity="warning">
                      تفاوت موجود نیاز به بررسی دارد.
                    </Alert>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialogOpen(false)}>
            بستن
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}; 