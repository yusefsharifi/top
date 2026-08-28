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
import HistoryIcon from '@mui/icons-material/History';
import { PurchaseOrder } from '../../../types/procurement';
import { usePurchaseOrders, useDeletePurchaseOrder } from '../../../api/procurement';

interface PurchaseOrdersTableProps {
  filter?: any;
  onEdit: (order: PurchaseOrder) => void;
  onViewStatusHistory: (order: PurchaseOrder) => void;
  onExport: (orders: PurchaseOrder[]) => void;
  userRole: string;
}

export const PurchaseOrdersTable: React.FC<PurchaseOrdersTableProps> = ({ 
  filter, 
  onEdit, 
  onViewStatusHistory, 
  onExport, 
  userRole 
}) => {
  const { data: orders = [], isLoading } = usePurchaseOrders(filter);
  const deleteOrder = useDeletePurchaseOrder();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() =>
    orders.filter(o =>
      o.orderNumber.includes(search) ||
      o.supplierName.includes(search)
    ), [orders, search]);

  const paged = useMemo(() =>
    filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage]);

  const handleDelete = (id?: number) => {
    if (!id) return;
    deleteOrder.mutate(id);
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
              <TableCell>شماره سفارش</TableCell>
              <TableCell>تأمین‌کننده</TableCell>
              <TableCell>تاریخ سفارش</TableCell>
              <TableCell>تاریخ تحویل</TableCell>
              <TableCell>مبلغ نهایی</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell align="right">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  هیچ سفارشی یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              paged.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell>{order.orderNumber}</TableCell>
                  <TableCell>{order.supplierName}</TableCell>
                  <TableCell>
                    {new Date(order.orderDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {new Date(order.expectedDeliveryDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {order.finalAmount.toLocaleString()} تومان
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={order.status} 
                      color={
                        order.status === 'دریافت شده' ? 'success' :
                        order.status === 'لغو شده' ? 'error' :
                        order.status === 'ارسال شده' ? 'primary' :
                        order.status === 'تأیید شده' ? 'info' :
                        'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="تاریخچه وضعیت">
                      <IconButton onClick={() => onViewStatusHistory(order)} size="small">
                        <HistoryIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="ویرایش">
                      <IconButton onClick={() => onEdit(order)} size="small">
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    {userRole === 'admin' && (
                      <Tooltip title="حذف">
                        <IconButton 
                          onClick={() => handleDelete(order.id)} 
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