import React, { useMemo, useState } from "react";
import { Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip, TableContainer, Paper, Toolbar, TextField, Button, Snackbar, Alert } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { SalesInvoice } from "../../../types/crm";

export interface SalesInvoicesTableProps {
  invoices: SalesInvoice[];
  onEdit: (invoice: SalesInvoice) => void;
  onDelete: (id: number) => void;
  onView: (invoice: SalesInvoice) => void;
}

export const SalesInvoicesTable: React.FC<SalesInvoicesTableProps> = ({ invoices, onEdit, onDelete, onView }) => {
  const [search, setSearch] = useState("");
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });

  const filtered = useMemo(() =>
    invoices.filter(i =>
      i.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      i.customerName.toLowerCase().includes(search.toLowerCase())
    ), [invoices, search]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SalesInvoices");
    XLSX.writeFile(wb, "sales_invoices.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    (doc as any).autoTable({
      head: [Object.keys(filtered[0] || {})],
      body: filtered.map(row => Object.values(row)),
    });
    doc.save("sales_invoices.pdf");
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
              <TableCell align="right">شماره فاکتور</TableCell>
              <TableCell align="right">مشتری</TableCell>
              <TableCell align="right">تاریخ فاکتور</TableCell>
              <TableCell align="right">تاریخ سررسید</TableCell>
              <TableCell align="right">جمع کل</TableCell>
              <TableCell align="right">وضعیت پرداخت</TableCell>
              <TableCell align="right">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} align="center">هیچ فاکتوری یافت نشد.</TableCell></TableRow>
            ) : (
              filtered.map((invoice) => (
                <TableRow key={invoice.id} hover>
                  <TableCell align="right">{invoice.invoiceNumber}</TableCell>
                  <TableCell align="right">{invoice.customerName}</TableCell>
                  <TableCell align="right">{invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString() : ""}</TableCell>
                  <TableCell align="right">{invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : ""}</TableCell>
                  <TableCell align="right">{invoice.totalAmount.toLocaleString()} {invoice.currency}</TableCell>
                  <TableCell align="right">
                    <Chip label={invoice.status} color={invoice.status === "پرداخت شده" ? "success" : invoice.status === "نیمه پرداخت" ? "warning" : "default"} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="مشاهده جزئیات">
                      <IconButton onClick={() => onView(invoice)}><VisibilityIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="ویرایش">
                      <IconButton onClick={() => onEdit(invoice)}><EditIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="حذف">
                      <IconButton onClick={() => onDelete(invoice.id!)}><DeleteIcon color="error" /></IconButton>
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