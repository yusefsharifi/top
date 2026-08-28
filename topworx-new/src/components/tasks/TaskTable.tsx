import React from "react";
import {
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Task } from "../../api/tasks/types";

const statusLabels: Record<string, string> = {
  todo: "در انتظار",
  in_progress: "در حال انجام",
  done: "انجام شده",
  cancelled: "لغو شده",
};

const priorityColors: Record<string, "default" | "primary" | "warning" | "error"> = {
  low: "default",
  medium: "primary",
  high: "error",
};

export const TaskTable: React.FC<{
  data: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}> = ({ data, onEdit, onDelete }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>عنوان</TableCell>
        <TableCell>وضعیت</TableCell>
        <TableCell>اولویت</TableCell>
        <TableCell>مسئول</TableCell>
        <TableCell>تاریخ سررسید</TableCell>
        <TableCell>عملیات</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {data.map((task) => (
        <TableRow key={task.id}>
          <TableCell>{task.title}</TableCell>
          <TableCell>
            <Chip label={statusLabels[task.status]} color={
              task.status === "done" ? "success" :
              task.status === "in_progress" ? "primary" :
              task.status === "cancelled" ? "error" : "default"
            } />
          </TableCell>
          <TableCell>
            <Chip label={task.priority === "high" ? "زیاد" : task.priority === "medium" ? "متوسط" : "کم"}
                  color={priorityColors[task.priority]} />
          </TableCell>
          <TableCell>{task.assignee.name}</TableCell>
          <TableCell>{new Date(task.dueDate).toLocaleDateString("fa-IR")}</TableCell>
          <TableCell>
            <Tooltip title="ویرایش">
              <IconButton onClick={() => onEdit(task)}><EditIcon /></IconButton>
            </Tooltip>
            <Tooltip title="حذف">
              <IconButton onClick={() => onDelete(task.id)}><DeleteIcon /></IconButton>
            </Tooltip>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);