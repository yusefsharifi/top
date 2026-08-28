import React from "react";
import {
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import { Payroll } from "../../api/payroll/types";
import { Checkbox, Button } from "@mui/material";

const [selected, setSelected] = useState<string[]>([]);

<TableCell>
  <Checkbox checked={selected.includes(p.id)} onChange={e => {
    setSelected(e.target.checked ? [...selected, p.id] : selected.filter(id => id !== p.id));
  }} />
</TableCell>

<Button onClick={() => payMultiple(selected)}>پرداخت گروهی</Button>
const statusLabels: Record<string, string> = {
  pending: "در انتظار پرداخت",
  paid: "پرداخت شده",
  cancelled: "لغو شده",
};

export const PayrollTable: React.FC<{
  data: Payroll[];
  onDetails: (id: string) => void;
}> = ({ data, onDetails }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>نام پرسنل</TableCell>
        <TableCell>ماه</TableCell>
        <TableCell>سال</TableCell>
        <TableCell>جمع کل</TableCell>
        <TableCell>خالص پرداختی</TableCell>
        <TableCell>وضعیت</TableCell>
        <TableCell>عملیات</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {data.map((p) => (
        <TableRow key={p.id}>
          <TableCell>{p.employeeName}</TableCell>
          <TableCell>{p.month}</TableCell>
          <TableCell>{p.year}</TableCell>
          <TableCell>{p.total.toLocaleString()}</TableCell>
          <TableCell>{p.net.toLocaleString()}</TableCell>
          <TableCell>
            <Chip label={statusLabels[p.status]} color={
              p.status === "paid" ? "success" :
              p.status === "pending" ? "warning" : "error"
            } />
          </TableCell>
          <TableCell>
            <Tooltip title="مشاهده جزئیات">
              <IconButton onClick={() => onDetails(p.id)}><VisibilityIcon /></IconButton>
            </Tooltip>
            {p.pdfUrl && (
              <Tooltip title="دانلود PDF">
                <IconButton component="a" href={p.pdfUrl} target="_blank"><DownloadIcon /></IconButton>
              </Tooltip>
            )}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);