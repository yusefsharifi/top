import React from "react";
import {
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import { Contract } from "../../api/contracts/types";

<Button onClick={() => archiveContract(contract.id)}>آرشیو</Button>

const statusLabels: Record<string, string> = {
  active: "فعال",
  expired: "منقضی",
  terminated: "فسخ‌شده",
  renewed: "تمدیدشده",
};

export const ContractTable: React.FC<{
  data: Contract[];
  onDetails: (id: string) => void;
}> = ({ data, onDetails }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>عنوان</TableCell>
        <TableCell>نوع</TableCell>
        <TableCell>طرف قرارداد</TableCell>
        <TableCell>تاریخ شروع</TableCell>
        <TableCell>تاریخ پایان</TableCell>
        <TableCell>وضعیت</TableCell>
        <TableCell>عملیات</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {data.map((c) => (
        <TableRow key={c.id}>
          <TableCell>{c.title}</TableCell>
          <TableCell>{c.type}</TableCell>
          <TableCell>{c.party.name}</TableCell>
          <TableCell>{new Date(c.startDate).toLocaleDateString("fa-IR")}</TableCell>
          <TableCell>{new Date(c.endDate).toLocaleDateString("fa-IR")}</TableCell>
          <TableCell>
            <Chip label={statusLabels[c.status]} color={
              c.status === "active" ? "success" :
              c.status === "renewed" ? "primary" :
              c.status === "expired" ? "warning" : "error"
            } />
          </TableCell>
          <TableCell>
            <Tooltip title="مشاهده جزئیات">
              <IconButton onClick={() => onDetails(c.id)}><VisibilityIcon /></IconButton>
            </Tooltip>
            <Tooltip title="دانلود">
              <IconButton component="a" href={c.fileUrl} target="_blank"><DownloadIcon /></IconButton>
            </Tooltip>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);