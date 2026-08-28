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
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  AccountBalance as AccountBalanceIcon,
} from '@mui/icons-material';
import { BankAccount, AccountingFilters } from '../../../types/accounting';

interface BankAccountsTableProps {
  accounts: BankAccount[];
  loading?: boolean;
  onEdit: (account: BankAccount) => void;
  onDelete: (account: BankAccount) => void;
  onView: (account: BankAccount) => void;
  onAdd: () => void;
  onFiltersChange: (filters: AccountingFilters) => void;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  userRole?: string;
}

const accountTypeColors = {
  checking: 'primary',
  savings: 'success',
  credit: 'warning',
} as const;

const accountTypeLabels = {
  checking: 'جاری',
  savings: 'پس‌انداز',
  credit: 'اعتباری',
};

export const BankAccountsTable: React.FC<BankAccountsTableProps> = ({
  accounts,
  loading = false,
  onEdit,
  onDelete,
  onView,
  onAdd,
  onFiltersChange,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  userRole,
}) => {
  const [filters, setFilters] = useState<AccountingFilters>({
    account_type: '',
    search: '',
  });
  const [sortField, setSortField] = useState<keyof BankAccount>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: keyof BankAccount) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleFilterChange = (key: keyof AccountingFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const sortedAccounts = useMemo(() => {
    return [...accounts].sort((a, b) => {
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
  }, [accounts, sortField, sortDirection]);

  const canEdit = userRole === 'admin' || userRole === 'accountant';
  const canDelete = userRole === 'admin';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  return (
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
            placeholder="نام حساب، شماره حساب یا نام بانک..."
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>نوع حساب</InputLabel>
            <Select
              value={filters.account_type}
              label="نوع حساب"
              onChange={(e) => handleFilterChange('account_type', e.target.value)}
            >
              <MenuItem value="">همه</MenuItem>
              <MenuItem value="checking">جاری</MenuItem>
              <MenuItem value="savings">پس‌انداز</MenuItem>
              <MenuItem value="credit">اعتباری</MenuItem>
            </Select>
          </FormControl>
          <Box sx={{ flexGrow: 1 }} />
          <Tooltip title="افزودن حساب بانکی جدید">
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
                  active={sortField === 'name'}
                  direction={sortField === 'name' ? sortDirection : 'asc'}
                  onClick={() => handleSort('name')}
                >
                  نام حساب
                </TableSortLabel>
              </TableCell>
              <TableCell>شماره حساب</TableCell>
              <TableCell>نام بانک</TableCell>
              <TableCell>شعبه</TableCell>
              <TableCell>نوع حساب</TableCell>
              <TableCell>ارز</TableCell>
              <TableCell align="right">موجودی فعلی</TableCell>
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
                <TableCell colSpan={10} align="center">
                  <Typography>در حال بارگذاری...</Typography>
                </TableCell>
              </TableRow>
            ) : sortedAccounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center">
                  <Typography>هیچ حساب بانکی یافت نشد</Typography>
                </TableCell>
              </TableRow>
            ) : (
              sortedAccounts.map((account) => (
                <TableRow key={account.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccountBalanceIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" fontWeight="medium">
                        {account.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace">
                      {account.account_number}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {account.bank_name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {account.branch_name || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={accountTypeLabels[account.account_type]}
                      color={accountTypeColors[account.account_type]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace">
                      {account.currency}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography 
                      variant="body2" 
                      fontFamily="monospace"
                      color={account.current_balance >= 0 ? 'success.main' : 'error.main'}
                      fontWeight="medium"
                    >
                      {formatCurrency(account.current_balance)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={account.is_active ? 'فعال' : 'غیرفعال'}
                      color={account.is_active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(account.created_at).toLocaleDateString('fa-IR')}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      <Tooltip title="مشاهده">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => onView(account)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      {canEdit && (
                        <Tooltip title="ویرایش">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => onEdit(account)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                      {canDelete && (
                        <Tooltip title="حذف">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onDelete(account)}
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
  );
}; 