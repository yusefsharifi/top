import React from "react";
import {
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip, Avatar
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Employee } from "../../api/hr/types";

const statusLabels: Record<string, string> = {
  active: "فعال",
  inactive: "غیرفعال",
  on_leave: "مرخصی",
  retired: "بازنشسته",
};

export const EmployeeTable: React.FC<{
  data: Employee[];
  onEdit: (emp: Employee) => void;
  onDelete: (id: string) => void;
  onProfile: (id: string) => void;
}> = ({ data, onEdit, onDelete, onProfile }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>عکس</TableCell>
        <TableCell>کد پرسنلی</TableCell>
        <TableCell>نام</TableCell>
        <TableCell>سمت</TableCell>
        <TableCell>دپارتمان</TableCell>
        <TableCell>وضعیت</TableCell>
        <TableCell>عملیات</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {data.map((emp) => (
        <TableRow key={emp.id}>
          <TableCell>
            <Avatar src={emp.avatarUrl}>{emp.firstName[0]}</Avatar>
          </TableCell>
          <TableCell>{emp.code}</TableCell>
          <TableCell>{emp.firstName} {emp.lastName}</TableCell>
          <TableCell>{emp.position}</TableCell>
          <TableCell>{emp.department}</TableCell>
          <TableCell>
            <Chip label={statusLabels[emp.status]} color={
              emp.status === "active" ? "success" :
              emp.status === "on_leave" ? "warning" :
              emp.status === "retired" ? "default" : "error"
            } />
          </TableCell>
          <TableCell>
            <Tooltip title="پروفایل">
              <IconButton onClick={() => onProfile(emp.id)}><VisibilityIcon /></IconButton>
            </Tooltip>
            <Tooltip title="ویرایش">
              <IconButton onClick={() => onEdit(emp)}><EditIcon /></IconButton>
            </Tooltip>
            <Tooltip title="حذف">
              <IconButton onClick={() => onDelete(emp.id)}><DeleteIcon /></IconButton>
            </Tooltip>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);