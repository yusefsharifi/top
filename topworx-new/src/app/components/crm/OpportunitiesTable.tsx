import React, { useMemo, useState } from "react";
import { Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip, TableContainer, Paper, Toolbar, TextField, Button, Snackbar, Alert } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Opportunity } from "../../../types/crm";

export interface OpportunitiesTableProps {
  opportunities: Opportunity[];
  onEdit: (op: Opportunity) => void;
  onDelete: (id: number) => void;
  onView: (op: Opportunity) => void;
  renderActions?: (op: Opportunity) => React.ReactNode;
}

export const OpportunitiesTable: React.FC<OpportunitiesTableProps> = ({ opportunities, onEdit, onDelete, onView }) => {
  const [search, setSearch] = useState("");
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });

  const filtered = useMemo(() =>
    opportunities.filter(o =>
      o.title.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.ownerName.toLowerCase().includes(search.toLowerCase())
    ), [opportunities, search]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Opportunities");
    XLSX.writeFile(wb, "opportunities.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    (doc as any).autoTable({
      head: [Object.keys(filtered[0] || {})],
      body: filtered.map(row => Object.values(row)),
    });
    doc.save("opportunities.pdf");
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
              <TableCell align="right">عنوان</TableCell>
              <TableCell align="right">مشتری</TableCell>
              <TableCell align="right">کارشناس</TableCell>
              <TableCell align="right">مرحله</TableCell>
              <TableCell align="right">مبلغ</TableCell>
              <TableCell align="right">درصد احتمال</TableCell>
              <TableCell align="right">وضعیت</TableCell>
              <TableCell align="right">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={8} align="center">هیچ فرصتی یافت نشد.</TableCell></TableRow>
            ) : (
              filtered.map((op) => (
                <TableRow key={op.id} hover>
                  <TableCell align="right">{op.title}</TableCell>
                  <TableCell align="right">{op.customerName}</TableCell>
                  <TableCell align="right">{op.ownerName}</TableCell>
                  <TableCell align="right">{op.stage}</TableCell>
                  <TableCell align="right">{op.amount.toLocaleString()} {op.currency}</TableCell>
                  <TableCell align="right">{op.probability}%</TableCell>
                  <TableCell align="right">
                    <Chip label={op.status} color={op.status === "برنده" ? "success" : op.status === "باخته" ? "error" : "default"} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="مشاهده جزئیات">
                      <IconButton onClick={() => onView(op)}><VisibilityIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="ویرایش">
                      <IconButton onClick={() => onEdit(op)}><EditIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="حذف">
                      <IconButton onClick={() => onDelete(op.id!)}><DeleteIcon color="error" /></IconButton>
                    </Tooltip>
                    {renderActions && renderActions(op)}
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