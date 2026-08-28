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
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Sync as SyncIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Receipt as ReceiptIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';
import { BankTransaction, BankTransactionFilters } from '../../../types/accounting';

interface BankTransactionsTableProps {
  transactions: BankTransaction[];
  loading?: boolean;
  onEdit: (transaction: BankTransaction) => void;
  onDelete: (transaction: BankTransaction) => void;
  onView: (transaction: BankTransaction) => void;
  onAdd: () => void;
  onReconcile: (transaction: BankTransaction) => void;
  onFiltersChange: (filters: BankTransactionFilters) => void;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  userRole?: string;
}

const transactionTypeColors = {
  deposit: 'success',
  withdrawal: 'error',
  transfer: 'info',
  fee: 'warning',
  interest: 'primary',
} as const;

const transactionTypeLabels = {
  deposit: 'واریز',
  withdrawal: 'برداشت',
  transfer: 'انتقال',
  fee: 'کارمزد',
  interest: 'سود',
};

const statusColors = {
  pending: 'warning',
  completed: 'success',
  cancelled: 'error',
} as const;

const statusLabels = {
  pending: 'معلق',
  completed: 'تکمیل شده',
  cancelled: 'لغو شده',
};

export const BankTransactionsTable: React.FC<BankTransactionsTableProps> = ({
  transactions,
  loading = false,
  onEdit,
  onDelete,
  onView,
  onAdd,
  onReconcile,
  onFiltersChange,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  userRole,
}) => {
  const [filters, setFilters] = useState<BankTransactionFilters>({
    bank_account_id: '',
    type: '',
    status: '',
    reconciled: undefined,
    search: '',
  });
  const [sortField, setSortField] = useState<keyof BankTransaction>('transaction_date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedTransaction, setSelectedTransaction] = useState<BankTransaction | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const handleSort = (field: keyof BankTransaction) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleFilterChange = (key: keyof BankTransactionFilters, value: string | boolean | undefined) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleViewDetails = (transaction: BankTransaction) => {
    setSelectedTransaction(transaction);
    setDetailsDialogOpen(true);
  };

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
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
  }, [transactions, sortField, sortDirection]);

  const canEdit = userRole === 'admin' || userRole === 'accountant';
  const canDelete = userRole === 'admin';
  const canReconcile = userRole === 'admin' || userRole === 'accountant';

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
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
            <TextField
              label="جستجو"
              size="small"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              sx={{ minWidth: 200 }}
              placeholder="مرجع، توضیحات یا شماره حساب..."
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>نوع تراکنش</InputLabel>
              <Select
                value={filters.type}
                label="نوع تراکنش"
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                <MenuItem value="">همه</MenuItem>
                <MenuItem value="deposit">واریز</MenuItem>
                <MenuItem value="withdrawal">برداشت</MenuItem>
                <MenuItem value="transfer">انتقال</MenuItem>
                <MenuItem value="fee">کارمزد</MenuItem>
                <MenuItem value="interest">سود</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>وضعیت</InputLabel>
              <Select
                value={filters.status}
                label="وضعیت"
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <MenuItem value="">همه</MenuItem>
                <MenuItem value="pending">معلق</MenuItem>
                <MenuItem value="completed">تکمیل شده</MenuItem>
                <MenuItem value="cancelled">لغو شده</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>تطبیق</InputLabel>
              <Select
                value={filters.reconciled === undefined ? '' : filters.reconciled ? 'true' : 'false'}
                label="تطبیق"
                onChange={(e) => {
                  const value = e.target.value;
                  handleFilterChange('reconciled', value === '' ? undefined : value === 'true');
                }}
              >
                <MenuItem value="">همه</MenuItem>
                <MenuItem value="true">تطبیق شده</MenuItem>
                <MenuItem value="false">تطبیق نشده</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ flexGrow: 1 }} />
            <Tooltip title="افزودن تراکنش جدید">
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
                <TableCell>
                  <TableSortLabel
                    active={sortField === 'transaction_date'}
                    direction={sortField === 'transaction_date' ? sortDirection : 'asc'}
                    onClick={() => handleSort('transaction_date')}
                  >
                    تاریخ تراکنش
                  </TableSortLabel>
                </TableCell>
                <TableCell>حساب بانکی</TableCell>
                <TableCell>مرجع</TableCell>
                <TableCell>توضیحات</TableCell>
                <TableCell>نوع</TableCell>
                <TableCell align="right">مبلغ</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>تطبیق</TableCell>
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
                  <TableCell colSpan={10} align="center">
                    <Typography>در حال بارگذاری...</Typography>
                  </TableCell>
                </TableRow>
              ) : sortedTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    <Typography>هیچ تراکنشی یافت نشد</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                sortedTransactions.map((transaction) => (
                  <TableRow key={transaction.id} hover>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(transaction.transaction_date)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {transaction.bank_account_name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {transaction.reference}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                        {transaction.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={transactionTypeLabels[transaction.type]}
                        color={transactionTypeColors[transaction.type]}
                        size="small"
                        icon={
                          transaction.type === 'deposit' ? <TrendingUpIcon /> :
                          transaction.type === 'withdrawal' ? <TrendingDownIcon /> :
                          <ReceiptIcon />
                        }
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography 
                        variant="body2" 
                        fontFamily="monospace"
                        color={transaction.type === 'deposit' ? 'success.main' : 'error.main'}
                        fontWeight="medium"
                      >
                        {formatCurrency(transaction.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={statusLabels[transaction.status]}
                        color={statusColors[transaction.status]}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.reconciled ? 'تطبیق شده' : 'تطبیق نشده'}
                        color={transaction.reconciled ? 'success' : 'default'}
                        size="small"
                        icon={transaction.reconciled ? <CheckCircleIcon /> : <SyncIcon />}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(transaction.created_at)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="مشاهده جزئیات">
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleViewDetails(transaction)}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        {canEdit && transaction.status === 'pending' && (
                          <Tooltip title="ویرایش">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => onEdit(transaction)}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canReconcile && !transaction.reconciled && (
                          <Tooltip title="تطبیق">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => onReconcile(transaction)}
                            >
                              <SyncIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canDelete && transaction.status === 'pending' && (
                          <Tooltip title="حذف">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => onDelete(transaction)}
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
            جزئیات تراکنش {selectedTransaction?.reference}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedTransaction && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    حساب بانکی
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedTransaction.bank_account_name}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تاریخ تراکنش
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(selectedTransaction.transaction_date)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تاریخ ارزش
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(selectedTransaction.value_date)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    نوع تراکنش
                  </Typography>
                  <Chip
                    label={transactionTypeLabels[selectedTransaction.type]}
                    color={transactionTypeColors[selectedTransaction.type]}
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    مبلغ
                  </Typography>
                  <Typography 
                    variant="h6" 
                    color={selectedTransaction.type === 'deposit' ? 'success.main' : 'error.main'}
                    sx={{ mb: 2 }}
                  >
                    {formatCurrency(selectedTransaction.amount)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    وضعیت
                  </Typography>
                  <Chip
                    label={statusLabels[selectedTransaction.status]}
                    color={statusColors[selectedTransaction.status]}
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    توضیحات
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedTransaction.description}
                  </Typography>
                </Grid>
                {selectedTransaction.reconciled && (
                  <Grid item xs={12}>
                    <Alert severity="success">
                      این تراکنش در تاریخ {selectedTransaction.reconciled_at && formatDate(selectedTransaction.reconciled_at)} تطبیق شده است.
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