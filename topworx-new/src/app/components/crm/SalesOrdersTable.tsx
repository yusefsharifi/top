import React, { useMemo, useState } from "react";
import { Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip, TableContainer, Paper, Toolbar, TextField, Button, Snackbar, Alert } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { SalesOrder } from "../../../types/crm";

export interface SalesOrdersTableProps {
  orders: SalesOrder[];
  onEdit: (order: SalesOrder) => void;
  onDelete: (id: number) => void;
  onView: (order: SalesOrder) => void;
}

export const SalesOrdersTable: React.FC<SalesOrdersTableProps> = ({ orders, onEdit, onDelete, onView }) => {
  const [search, setSearch] = useState("");
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });

  const filtered = useMemo(() =>
    orders.filter(o =>
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase())
    ), [orders, search]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SalesOrders");
    XLSX.writeFile(wb, "sales_orders.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    (doc as any).autoTable({
      head: [Object.keys(filtered[0] || {})],
      body: filtered.map(row => Object.values(row)),
    });
    doc.save("sales_orders.pdf");
  };

  return (
    <Paper sx={{ mt: 2 }}>
      <Toolbar sx={{ justifyContent: "space-between", flexDirection: "row-reverse" }}>
        <Button variant="outlined" onClick={exportExcel}>خروجی Excel</Button>
        <Button variant="outlined" onClick={exportPDF}>خروجی PDF</Button>
        <TextField
          label="جستجو"
          value={search}
          onChange={e => setSearch(e.target.value)}
          size="small"
          sx={{ width: 200 }}
        />
      </Toolbar>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell align="right">شماره سفارش</TableCell>
              <TableCell align="right">مشتری</TableCell>
              <TableCell align="right">تاریخ سفارش</TableCell>
              <TableCell align="right">مبلغ کل</TableCell>
              <TableCell align="right">وضعیت سفارش</TableCell>
              <TableCell align="right">وضعیت پرداخت</TableCell>
              <TableCell align="right">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} align="center">هیچ سفارشی یافت نشد.</TableCell></TableRow>
            ) : (
              filtered.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell align="right">{order.orderNumber}</TableCell>
                  <TableCell align="right">{order.customerName}</TableCell>
                  <TableCell align="right">{order.orderDate ? new Date(order.orderDate).toLocaleDateString() : ""}</TableCell>
                  <TableCell align="right">{order.totalAmount.toLocaleString()} {order.currency}</TableCell>
                  <TableCell align="right">
                    <Chip label={order.status} color={order.status === "پرداخت شده" ? "success" : order.status === "لغو شده" ? "error" : "default"} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Chip label={order.paymentStatus} color={order.paymentStatus === "پرداخت شده" ? "success" : order.paymentStatus === "نیمه پرداخت" ? "warning" : "default"} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="مشاهده جزئیات">
                      <IconButton onClick={() => onView(order)}><VisibilityIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="ویرایش">
                      <IconButton onClick={() => onEdit(order)}><EditIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="حذف">
                      <IconButton onClick={() => onDelete(order.id!)}><DeleteIcon color="error" /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Paper>
  );
}; 