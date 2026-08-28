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
  Tooltip,
  Chip,
  TablePagination,
  TextField,
  Box,
  Typography
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { PurchaseRequest } from '../../../types/procurement';
import { usePurchaseRequests, useDeletePurchaseRequest } from '../../../api/procurement';

interface PurchaseRequestsTableProps {
  filter?: any;
  onEdit: (request: PurchaseRequest) => void;
  onExport: (requests: PurchaseRequest[]) => void;
  userRole: string;
}

export const PurchaseRequestsTable: React.FC<PurchaseRequestsTableProps> = ({ 
  filter, 
  onEdit, 
  onExport, 
  userRole 
}) => {
  const { data: requests = [], isLoading } = usePurchaseRequests(filter);
  const deleteRequest = useDeletePurchaseRequest();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() =>
    requests.filter(r =>
      r.requestNumber.includes(search) ||
      r.department.includes(search)
    ), [requests, search]);

  const paged = useMemo(() =>
    filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage]);

  const handleDelete = (id?: number) => {
    if (!id) return;
    deleteRequest.mutate(id);
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (isLoading) {
    return <Typography>در حال بارگذاری...</Typography>;
  }

  return (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <TextField
          label="جستجو"
          variant="outlined"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: 300 }}
        />
        <Typography variant="body2" color="text.secondary">
          تعداد کل: {filtered.length}
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>شماره درخواست</TableCell>
              <TableCell>دپارتمان</TableCell>
              <TableCell>تاریخ درخواست</TableCell>
              <TableCell>تاریخ مورد نیاز</TableCell>
              <TableCell>اولویت</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell align="right">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  هیچ درخواستی یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              paged.map((request) => (
                <TableRow key={request.id} hover>
                  <TableCell>{request.requestNumber}</TableCell>
                  <TableCell>{request.department}</TableCell>
                  <TableCell>
                    {new Date(request.requestDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {new Date(request.requiredDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={request.priority} 
                      color={
                        request.priority === 'فوری' ? 'error' :
                        request.priority === 'زیاد' ? 'warning' :
                        request.priority === 'متوسط' ? 'primary' :
                        'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={request.status} 
                      color={
                        request.status === 'تکمیل شده' ? 'success' :
                        request.status === 'رد شده' ? 'error' :
                        request.status === 'تأیید شده' ? 'primary' :
                        request.status === 'در حال خرید' ? 'info' :
                        'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="ویرایش">
                      <IconButton onClick={() => onEdit(request)} size="small">
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    {userRole === 'admin' && (
                      <Tooltip title="حذف">
                        <IconButton 
                          onClick={() => handleDelete(request.id)} 
                          size="small"
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filtered.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="تعداد در صفحه:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} از ${count}`}
      />
    </Box>
  );
}; 