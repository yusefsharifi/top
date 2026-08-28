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
  Collapse,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  PostAdd as PostIcon,
  Cancel as CancelIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import { JournalEntry, JournalEntryLine, AccountingFilters } from '../../../types/accounting';

interface JournalEntriesTableProps {
  entries: JournalEntry[];
  loading?: boolean;
  onEdit: (entry: JournalEntry) => void;
  onDelete: (entry: JournalEntry) => void;
  onView: (entry: JournalEntry) => void;
  onAdd: () => void;
  onPost: (entry: JournalEntry) => void;
  onCancel: (entry: JournalEntry) => void;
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
  posted: 'success',
  cancelled: 'error',
} as const;

const statusLabels = {
  draft: 'پیش‌نویس',
  posted: 'ثبت شده',
  cancelled: 'لغو شده',
};

export const JournalEntriesTable: React.FC<JournalEntriesTableProps> = ({
  entries,
  loading = false,
  onEdit,
  onDelete,
  onView,
  onAdd,
  onPost,
  onCancel,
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
  const [sortField, setSortField] = useState<keyof JournalEntry>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [linesDialogOpen, setLinesDialogOpen] = useState(false);

  const handleSort = (field: keyof JournalEntry) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleFilterChange = (key: keyof AccountingFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleRowExpand = (entryId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(entryId)) {
      newExpanded.delete(entryId);
    } else {
      newExpanded.add(entryId);
    }
    setExpandedRows(newExpanded);
  };

  const handleViewLines = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setLinesDialogOpen(true);
  };

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => {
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
  }, [entries, sortField, sortDirection]);

  const canEdit = userRole === 'admin' || userRole === 'accountant';
  const canDelete = userRole === 'admin';
  const canPost = userRole === 'admin' || userRole === 'accountant';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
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
              placeholder="شماره سند، مرجع یا توضیحات..."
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
                <MenuItem value="posted">ثبت شده</MenuItem>
                <MenuItem value="cancelled">لغو شده</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ flexGrow: 1 }} />
            <Tooltip title="افزودن سند جدید">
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
                <TableCell padding="checkbox" />
                <TableCell>
                  <TableSortLabel
                    active={sortField === 'entry_number'}
                    direction={sortField === 'entry_number' ? sortDirection : 'asc'}
                    onClick={() => handleSort('entry_number')}
                  >
                    شماره سند
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortField === 'date'}
                    direction={sortField === 'date' ? sortDirection : 'asc'}
                    onClick={() => handleSort('date')}
                  >
                    تاریخ
                  </TableSortLabel>
                </TableCell>
                <TableCell>مرجع</TableCell>
                <TableCell>توضیحات</TableCell>
                <TableCell align="right">جمع بدهکار</TableCell>
                <TableCell align="right">جمع بستانکار</TableCell>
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
              ) : sortedEntries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    <Typography>هیچ سندی یافت نشد</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                sortedEntries.map((entry) => (
                  <React.Fragment key={entry.id}>
                    <TableRow hover>
                      <TableCell padding="checkbox">
                        <IconButton
                          size="small"
                          onClick={() => handleRowExpand(entry.id)}
                        >
                          {expandedRows.has(entry.id) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <ReceiptIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                          <Typography variant="body2" fontFamily="monospace">
                            {entry.entry_number}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(entry.date).toLocaleDateString('fa-IR')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap>
                          {entry.reference}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                          {entry.description}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="error.main" fontFamily="monospace">
                          {formatCurrency(entry.total_debit)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="success.main" fontFamily="monospace">
                          {formatCurrency(entry.total_credit)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={statusLabels[entry.status]}
                          color={statusColors[entry.status]}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {new Date(entry.created_at).toLocaleDateString('fa-IR')}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <Tooltip title="مشاهده">
                            <IconButton
                              size="small"
                              color="info"
                              onClick={() => onView(entry)}
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="مشاهده ردیف‌ها">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleViewLines(entry)}
                            >
                              <ReceiptIcon />
                            </IconButton>
                          </Tooltip>
                          {canEdit && entry.status === 'draft' && (
                            <Tooltip title="ویرایش">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => onEdit(entry)}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canPost && entry.status === 'draft' && (
                            <Tooltip title="ثبت سند">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => onPost(entry)}
                              >
                                <PostIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canPost && entry.status === 'posted' && (
                            <Tooltip title="لغو سند">
                              <IconButton
                                size="small"
                                color="warning"
                                onClick={() => onCancel(entry)}
                              >
                                <CancelIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canDelete && entry.status === 'draft' && (
                            <Tooltip title="حذف">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => onDelete(entry)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                    
                    {/* Expanded Row - Summary */}
                    <TableRow>
                      <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={10}>
                        <Collapse in={expandedRows.has(entry.id)} timeout="auto" unmountOnExit>
                          <Box sx={{ margin: 1 }}>
                            <Typography variant="h6" gutterBottom component="div">
                              خلاصه سند
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 4, mb: 2 }}>
                              <Typography variant="body2">
                                <strong>تاریخ ثبت:</strong> {entry.posted_at ? new Date(entry.posted_at).toLocaleDateString('fa-IR') : 'ثبت نشده'}
                              </Typography>
                              <Typography variant="body2">
                                <strong>ثبت کننده:</strong> {entry.posted_by || 'ثبت نشده'}
                              </Typography>
                              <Typography variant="body2">
                                <strong>ایجاد کننده:</strong> {entry.created_by}
                              </Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                              {entry.description}
                            </Typography>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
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

      {/* Lines Dialog */}
      <Dialog
        open={linesDialogOpen}
        onClose={() => setLinesDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6">
            ردیف‌های سند {selectedEntry?.entry_number}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedEntry && (
            <Box>
              <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="body2">
                  <strong>تاریخ:</strong> {new Date(selectedEntry.date).toLocaleDateString('fa-IR')}
                </Typography>
                <Typography variant="body2">
                  <strong>مرجع:</strong> {selectedEntry.reference}
                </Typography>
                <Typography variant="body2">
                  <strong>توضیحات:</strong> {selectedEntry.description}
                </Typography>
              </Box>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                ردیف‌های این سند در حال حاضر در حال بارگذاری است...
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLinesDialogOpen(false)}>
            بستن
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}; 