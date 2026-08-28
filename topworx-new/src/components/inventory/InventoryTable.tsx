import React from "react";
import {
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { InventoryItem } from "../../api/inventory/types";

const statusLabels: Record<string, string> = {
  ok: "عادی",
  low: "کمبود",
  over: "مازاد",
};

export const InventoryTable: React.FC<{
  data: InventoryItem[];
  onDetails: (id: string) => void;
}> = ({ data, onDetails }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>کد کالا</TableCell>
        <TableCell>نام کالا</TableCell>
        <TableCell>دسته‌بندی</TableCell>
        <TableCell>انبار</TableCell>
        <TableCell>موجودی</TableCell>
        <TableCell>واحد</TableCell>
        <TableCell>وضعیت</TableCell>
        <TableCell>عملیات</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {data.map((item) => (
        <TableRow key={item.id}>
          <TableCell>{item.product.code}</TableCell>
          <TableCell>{item.product.name}</TableCell>
          <TableCell>{item.product.category}</TableCell>
          <TableCell>{item.warehouse.name}</TableCell>
          <TableCell>{item.quantity}</TableCell>
          <TableCell>{item.product.unit}</TableCell>
          <TableCell>
            <Chip label={statusLabels[item.status]} color={
              item.status === "ok" ? "success" :
              item.status === "low" ? "error" : "warning"
            } />
          </TableCell>
          <TableCell>
            <Tooltip title="مشاهده جزئیات">
              <IconButton onClick={() => onDetails(item.id)}><VisibilityIcon /></IconButton>
            </Tooltip>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);