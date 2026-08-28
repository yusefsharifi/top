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
  LinearProgress,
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
  Convert as ConvertIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
import { Lead, LeadFilters } from '../../../types/sales';

interface LeadsTableProps {
  leads: Lead[];
  loading?: boolean;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onView: (lead: Lead) => void;
  onAdd: () => void;
  onConvert: (lead: Lead) => void;
  onFiltersChange: (filters: LeadFilters) => void;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  userRole?: string;
}

const statusColors = {
  new: 'default',
  contacted: 'info',
  qualified: 'primary',
  proposal: 'warning',
  negotiation: 'secondary',
  won: 'success',
  lost: 'error',
} as const;

const statusLabels = {
  new: 'جدید',
  contacted: 'تماس گرفته شده',
  qualified: 'تأیید شده',
  proposal: 'پیشنهاد',
  negotiation: 'مذاکره',
  won: 'موفق',
  lost: 'ناموفق',
};

const priorityColors = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  urgent: 'error',
} as const;

const priorityLabels = {
  low: 'کم',
  medium: 'متوسط',
  high: 'زیاد',
  urgent: 'فوری',
};

const sourceColors = {
  website: 'primary',
  social_media: 'secondary',
  referral: 'success',
  cold_call: 'warning',
  event: 'info',
  other: 'default',
} as const;

const sourceLabels = {
  website: 'وب‌سایت',
  social_media: 'شبکه‌های اجتماعی',
  referral: 'معرفی',
  cold_call: 'تماس سرد',
  event: 'رویداد',
  other: 'سایر',
};

export const LeadsTable: React.FC<LeadsTableProps> = ({
  leads,
  loading = false,
  onEdit,
  onDelete,
  onView,
  onAdd,
  onConvert,
  onFiltersChange,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  userRole,
}) => {
  const [filters, setFilters] = useState<LeadFilters>({
    status: '',
    source: '',
    priority: '',
    assigned_to: '',
    search: '',
  });
  const [sortField, setSortField] = useState<keyof Lead>('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: keyof Lead) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleFilterChange = (key: keyof LeadFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const sortedLeads = useMemo(() => {
    return [...leads].sort((a, b) => {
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
  }, [leads, sortField, sortDirection]);

  const canEdit = userRole === 'admin' || userRole === 'manager' || userRole === 'sales';
  const canDelete = userRole === 'admin';
  const canConvert = userRole === 'admin' || userRole === 'manager' || userRole === 'sales';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  const getProbabilityColor = (probability: number) => {
    if (probability >= 80) return 'success';
    if (probability >= 60) return 'primary';
    if (probability >= 40) return 'warning';
    return 'error';
  };

  const getExpectedCloseDateColor = (dateString: string) => {
    const closeDate = new Date(dateString);
    const today = new Date();
    const diffDays = Math.ceil((closeDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'error';
    if (diffDays <= 7) return 'warning';
    return 'success';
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
            placeholder="نام، ایمیل، شرکت یا موقعیت..."
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>وضعیت</InputLabel>
            <Select
              value={filters.status}
              label="وضعیت"
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <MenuItem value="">همه</MenuItem>
              <MenuItem value="new">جدید</MenuItem>
              <MenuItem value="contacted">تماس گرفته شده</MenuItem>
              <MenuItem value="qualified">تأیید شده</MenuItem>
              <MenuItem value="proposal">پیشنهاد</MenuItem>
              <MenuItem value="negotiation">مذاکره</MenuItem>
              <MenuItem value="won">موفق</MenuItem>
              <MenuItem value="lost">ناموفق</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>منبع</InputLabel>
            <Select
              value={filters.source}
              label="منبع"
              onChange={(e) => handleFilterChange('source', e.target.value)}
            >
              <MenuItem value="">همه</MenuItem>
              <MenuItem value="website">وب‌سایت</MenuItem>
              <MenuItem value="social_media">شبکه‌های اجتماعی</MenuItem>
              <MenuItem value="referral">معرفی</MenuItem>
              <MenuItem value="cold_call">تماس سرد</MenuItem>
              <MenuItem value="event">رویداد</MenuItem>
              <MenuItem value="other">سایر</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>اولویت</InputLabel>
            <Select
              value={filters.priority}
              label="اولویت"
              onChange={(e) => handleFilterChange('priority', e.target.value)}
            >
              <MenuItem value="">همه</MenuItem>
              <MenuItem value="low">کم</MenuItem>
              <MenuItem value="medium">متوسط</MenuItem>
              <MenuItem value="high">زیاد</MenuItem>
              <MenuItem value="urgent">فوری</MenuItem>
            </Select>
          </FormControl>
          <Box sx={{ flexGrow: 1 }} />
          <Tooltip title="افزودن لید جدید">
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
              <TableCell>لید</TableCell>
              <TableCell>شرکت</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell>منبع</TableCell>
              <TableCell>اولویت</TableCell>
              <TableCell align="right">ارزش تخمینی</TableCell>
              <TableCell>احتمال موفقیت</TableCell>
              <TableCell>تاریخ سررسید</TableCell>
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
                <TableCell colSpan={11} align="center">
                  <Typography>در حال بارگذاری...</Typography>
                </TableCell>
              </TableRow>
            ) : sortedLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} align="center">
                  <Typography>هیچ لیدی یافت نشد</Typography>
                </TableCell>
              </TableRow>
            ) : (
              sortedLeads.map((lead) => (
                <TableRow key={lead.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: sourceColors[lead.source] }}>
                        {lead.company ? <BusinessIcon /> : <PersonIcon />}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {lead.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {lead.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {lead.company || '-'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {lead.position || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={statusLabels[lead.status]}
                      color={statusColors[lead.status]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={sourceLabels[lead.source]}
                      color={sourceColors[lead.source]}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={priorityLabels[lead.priority]}
                      color={priorityColors[lead.priority]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontFamily="monospace">
                      {formatCurrency(lead.estimated_value)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: '100%', mr: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={lead.probability}
                          color={getProbabilityColor(lead.probability)}
                          sx={{ height: 8, borderRadius: 5 }}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {lead.probability}%
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography 
                      variant="body2" 
                      color={getExpectedCloseDateColor(lead.expected_close_date)}
                    >
                      {formatDate(lead.expected_close_date)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {lead.assigned_to_name || 'تخصیص نیافته'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(lead.created_at)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      <Tooltip title="مشاهده">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => onView(lead)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      {canEdit && (
                        <Tooltip title="ویرایش">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => onEdit(lead)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                      {canConvert && lead.status !== 'won' && lead.status !== 'lost' && (
                        <Tooltip title="تبدیل به مشتری">
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => onConvert(lead)}
                          >
                            <ConvertIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                      {canDelete && (
                        <Tooltip title="حذف">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onDelete(lead)}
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