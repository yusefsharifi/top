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
  Avatar,
  Badge,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  AccountBalance as AccountBalanceIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';
import { Customer, CustomerFilters } from '../../../types/sales';

interface CustomersTableProps {
  customers: Customer[];
  loading?: boolean;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onView: (customer: Customer) => void;
  onAdd: () => void;
  onFiltersChange: (filters: CustomerFilters) => void;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  userRole?: string;
}

const customerTypeColors = {
  individual: 'primary',
  corporate: 'success',
  government: 'warning',
} as const;

const customerTypeLabels = {
  individual: 'شخصی',
  corporate: 'شرکتی',
  government: 'دولتی',
};

const statusColors = {
  active: 'success',
  inactive: 'default',
  suspended: 'error',
} as const;

const statusLabels = {
  active: 'فعال',
  inactive: 'غیرفعال',
  suspended: 'معلق',
};

export const CustomersTable: React.FC<CustomersTableProps> = ({
  customers,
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
  const [filters, setFilters] = useState<CustomerFilters>({
    customer_type: '',
    status: '',
    segment_id: '',
    assigned_to: '',
    search: '',
  });
  const [sortField, setSortField] = useState<keyof Customer>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: keyof Customer) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleFilterChange = (key: keyof CustomerFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const sortedCustomers = useMemo(() => {
    return [...customers].sort((a, b) => {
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
  }, [customers, sortField, sortDirection]);

  const canEdit = userRole === 'admin' || userRole === 'manager' || userRole === 'sales';
  const canDelete = userRole === 'admin';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const getCustomerIcon = (type: string) => {
    switch (type) {
      case 'individual':
        return <PersonIcon />;
      case 'corporate':
        return <BusinessIcon />;
      case 'government':
        return <AccountBalanceIcon />;
      default:
        return <PersonIcon />;
    }
  };

  const getBalanceColor = (balance: number) => {
    if (balance > 0) return 'error';
    if (balance < 0) return 'success';
    return 'default';
  };

  const getBalanceIcon = (balance: number) => {
    if (balance > 0) return <TrendingDownIcon />;
    if (balance < 0) return <TrendingUpIcon />;
    return null;
  };

  return (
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
            placeholder="نام، ایمیل، تلفن یا کد مشتری..."
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>نوع مشتری</InputLabel>
            <Select
              value={filters.customer_type}
              label="نوع مشتری"
              onChange={(e) => handleFilterChange('customer_type', e.target.value)}
            >
              <MenuItem value="">همه</MenuItem>
              <MenuItem value="individual">شخصی</MenuItem>
              <MenuItem value="corporate">شرکتی</MenuItem>
              <MenuItem value="government">دولتی</MenuItem>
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
              <MenuItem value="active">فعال</MenuItem>
              <MenuItem value="inactive">غیرفعال</MenuItem>
              <MenuItem value="suspended">معلق</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>بخش</InputLabel>
            <Select
              value={filters.segment_id}
              label="بخش"
              onChange={(e) => handleFilterChange('segment_id', e.target.value)}
            >
              <MenuItem value="">همه</MenuItem>
              <MenuItem value="vip">VIP</MenuItem>
              <MenuItem value="regular">عادی</MenuItem>
              <MenuItem value="premium">پریمیوم</MenuItem>
            </Select>
          </FormControl>
          <Box sx={{ flexGrow: 1 }} />
          <Tooltip title="افزودن مشتری جدید">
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
              <TableCell>مشتری</TableCell>
              <TableCell>اطلاعات تماس</TableCell>
              <TableCell>نوع</TableCell>
              <TableCell>بخش</TableCell>
              <TableCell>اعتبار</TableCell>
              <TableCell align="right">موجودی</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell>تخصیص</TableCell>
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
            ) : sortedCustomers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center">
                  <Typography>هیچ مشتری یافت نشد</Typography>
                </TableCell>
              </TableRow>
            ) : (
              sortedCustomers.map((customer) => (
                <TableRow key={customer.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: customerTypeColors[customer.customer_type] }}>
                        {getCustomerIcon(customer.customer_type)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {customer.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                          {customer.code}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" noWrap>
                        {customer.email}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {customer.phone}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={customerTypeLabels[customer.customer_type]}
                      color={customerTypeColors[customer.customer_type]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={customer.segment_name || 'نامشخص'}
                      variant="outlined"
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace">
                      {formatCurrency(customer.credit_limit)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'flex-end' }}>
                      {getBalanceIcon(customer.current_balance)}
                      <Typography 
                        variant="body2" 
                        fontFamily="monospace"
                        color={getBalanceColor(customer.current_balance)}
                        fontWeight="medium"
                      >
                        {formatCurrency(customer.current_balance)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={statusLabels[customer.status]}
                      color={statusColors[customer.status]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {customer.assigned_to_name || 'تخصیص نیافته'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(customer.created_at).toLocaleDateString('fa-IR')}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      <Tooltip title="مشاهده">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => onView(customer)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      {canEdit && (
                        <Tooltip title="ویرایش">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => onEdit(customer)}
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
                            onClick={() => onDelete(customer)}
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