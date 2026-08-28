import React, { useMemo, useState } from "react";
import { Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip, TableContainer, Paper, Toolbar, TextField, Button, Snackbar, Alert } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Activity } from "../../../types/crm";

export interface ActivitiesTableProps {
  activities: Activity[];
  onEdit: (activity: Activity) => void;
  onDelete: (id: number) => void;
  onView: (activity: Activity) => void;
}

export const ActivitiesTable: React.FC<ActivitiesTableProps> = ({ activities, onEdit, onDelete, onView }) => {
  const [search, setSearch] = useState("");
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });

  const filtered = useMemo(() =>
    activities.filter(a =>
      a.subject.toLowerCase().includes(search.toLowerCase()) ||
      a.ownerName.toLowerCase().includes(search.toLowerCase())
    ), [activities, search]);

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Activities");
    XLSX.writeFile(wb, "activities.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    (doc as any).autoTable({
      head: [Object.keys(filtered[0] || {})],
      body: filtered.map(row => Object.values(row)),
    });
    doc.save("activities.pdf");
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
              <TableCell align="right">موضوع</TableCell>
              <TableCell align="right">نوع</TableCell>
              <TableCell align="right">تاریخ</TableCell>
              <TableCell align="right">مسئول</TableCell>
              <TableCell align="right">وضعیت</TableCell>
              <TableCell align="right">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">هیچ فعالیتی یافت نشد.</TableCell></TableRow>
            ) : (
              filtered.map((activity) => (
                <TableRow key={activity.id} hover>
                  <TableCell align="right">{activity.subject}</TableCell>
                  <TableCell align="right">{activity.type}</TableCell>
                  <TableCell align="right">{activity.date ? new Date(activity.date).toLocaleDateString() : ""}</TableCell>
                  <TableCell align="right">{activity.ownerName}</TableCell>
                  <TableCell align="right">
                    <Chip label={activity.status} color={activity.status === "انجام شده" ? "success" : activity.status === "لغو شده" ? "error" : "default"} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="مشاهده جزئیات">
                      <IconButton onClick={() => onView(activity)}><VisibilityIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="ویرایش">
                      <IconButton onClick={() => onEdit(activity)}><EditIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="حذف">
                      <IconButton onClick={() => onDelete(activity.id!)}><DeleteIcon color="error" /></IconButton>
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