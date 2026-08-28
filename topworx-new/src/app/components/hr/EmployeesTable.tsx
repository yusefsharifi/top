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
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Work as WorkIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
import { Employee, HRFilters } from '../../../types/hr';

interface EmployeesTableProps {
  employees: Employee[];
  loading?: boolean;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
  onView: (employee: Employee) => void;
  onAdd: () => void;
  onFiltersChange: (filters: HRFilters) => void;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  userRole?: string;
}

const employmentTypeColors = {
  full_time: 'success',
  part_time: 'info',
  contract: 'warning',
  intern: 'secondary',
} as const;

const employmentTypeLabels = {
  full_time: 'تمام وقت',
  part_time: 'نیمه وقت',
  contract: 'قراردادی',
  intern: 'کارآموز',
};

const statusColors = {
  active: 'success',
  inactive: 'default',
  terminated: 'error',
  resigned: 'warning',
} as const;

const statusLabels = {
  active: 'فعال',
  inactive: 'غیرفعال',
  terminated: 'اخراج شده',
  resigned: 'استعفا داده',
};

export const EmployeesTable: React.FC<EmployeesTableProps> = ({
  employees,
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
  const [filters, setFilters] = useState<HRFilters>({
    department_id: '',
    status: '',
    employment_type: '',
    search: '',
  });
  const [sortField, setSortField] = useState<keyof Employee>('first_name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: keyof Employee) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleFilterChange = (key: keyof HRFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const sortedEmployees = useMemo(() => {
    return [...employees].sort((a, b) => {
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
  }, [employees, sortField, sortDirection]);

  const canEdit = userRole === 'admin' || userRole === 'hr_manager';
  const canDelete = userRole === 'admin';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getYearsOfService = (hireDate: string) => {
    const hire = new Date(hireDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - hire.getTime());
    const diffYears = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 365));
    return diffYears;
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
            placeholder="نام، ایمیل، کد کارمندی..."
          />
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
              <MenuItem value="terminated">اخراج شده</MenuItem>
              <MenuItem value="resigned">استعفا داده</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>نوع استخدام</InputLabel>
            <Select
              value={filters.employment_type}
              label="نوع استخدام"
              onChange={(e) => handleFilterChange('employment_type', e.target.value)}
            >
              <MenuItem value="">همه</MenuItem>
              <MenuItem value="full_time">تمام وقت</MenuItem>
              <MenuItem value="part_time">نیمه وقت</MenuItem>
              <MenuItem value="contract">قراردادی</MenuItem>
              <MenuItem value="intern">کارآموز</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>بخش</InputLabel>
            <Select
              value={filters.department_id}
              label="بخش"
              onChange={(e) => handleFilterChange('department_id', e.target.value)}
            >
              <MenuItem value="">همه</MenuItem>
              <MenuItem value="it">فناوری اطلاعات</MenuItem>
              <MenuItem value="hr">منابع انسانی</MenuItem>
              <MenuItem value="finance">مالی</MenuItem>
              <MenuItem value="sales">فروش</MenuItem>
              <MenuItem value="marketing">بازاریابی</MenuItem>
            </Select>
          </FormControl>
          <Box sx={{ flexGrow: 1 }} />
          <Tooltip title="افزودن کارمند جدید">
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
              <TableCell>کارمند</TableCell>
              <TableCell>اطلاعات تماس</TableCell>
              <TableCell>بخش</TableCell>
              <TableCell>سمت</TableCell>
              <TableCell>نوع استخدام</TableCell>
              <TableCell align="right">حقوق</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell>مدیر</TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortField === 'hire_date'}
                  direction={sortField === 'hire_date' ? sortDirection : 'asc'}
                  onClick={() => handleSort('hire_date')}
                >
                  تاریخ استخدام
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
            ) : sortedEmployees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center">
                  <Typography>هیچ کارمندی یافت نشد</Typography>
                </TableCell>
              </TableRow>
            ) : (
              sortedEmployees.map((employee) => (
                <TableRow key={employee.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Badge
                        overlap="circular"
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        badgeContent={
                          <Box
                            sx={{
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              bgcolor: statusColors[employee.status],
                              border: '2px solid white',
                            }}
                          />
                        }
                      >
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {getInitials(employee.first_name, employee.last_name)}
                        </Avatar>
                      </Badge>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {`${employee.first_name} ${employee.last_name}`}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontFamily="monospace">
                          {employee.employee_code}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2" noWrap>
                          {employee.email}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {employee.phone}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <BusinessIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2">
                        {employee.department_name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <WorkIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2">
                        {employee.position_name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={employmentTypeLabels[employee.employment_type]}
                      color={employmentTypeColors[employee.employment_type]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontFamily="monospace">
                      {formatCurrency(employee.salary)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {employee.currency}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={statusLabels[employee.status]}
                      color={statusColors[employee.status]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {employee.manager_name || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(employee.hire_date)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {getYearsOfService(employee.hire_date)} سال سابقه
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      <Tooltip title="مشاهده">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => onView(employee)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      {canEdit && (
                        <Tooltip title="ویرایش">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => onEdit(employee)}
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
                            onClick={() => onDelete(employee)}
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