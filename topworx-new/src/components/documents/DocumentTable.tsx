import React from "react";
import {
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Chip, Tooltip
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Document } from "../../api/documents/types";

<Button onClick={() => archiveDocument(doc.id)}>آرشیو</Button>

export const DocumentTable: React.FC<{
  data: Document[];
  onPreview: (doc: Document) => void;
  onDelete: (id: string) => void;
}> = ({ data, onPreview, onDelete }) => (
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>نام سند</TableCell>
        <TableCell>نوع</TableCell>
        <TableCell>حجم</TableCell>
        <TableCell>پوشه</TableCell>
        <TableCell>برچسب‌ها</TableCell>
        <TableCell>نسخه</TableCell>
        <TableCell>عملیات</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {data.map((doc) => (
        <TableRow key={doc.id}>
          <TableCell>{doc.name}</TableCell>
          <TableCell>{doc.type}</TableCell>
          <TableCell>{(doc.size / 1024).toFixed(1)} KB</TableCell>
          <TableCell>{doc.folder}</TableCell>
          <TableCell>
            {doc.tags.map(tag => <Chip key={tag} label={tag} size="small" sx={{ mr: 0.5 }} />)}
          </TableCell>
          <TableCell>{doc.version}</TableCell>
          <TableCell>
            <Tooltip title="پیش‌نمایش">
              <IconButton onClick={() => onPreview(doc)}><VisibilityIcon /></IconButton>
            </Tooltip>
            <Tooltip title="دانلود">
              <IconButton component="a" href={doc.url} target="_blank"><DownloadIcon /></IconButton>
            </Tooltip>
            <Tooltip title="حذف">
              <IconButton onClick={() => onDelete(doc.id)}><DeleteIcon /></IconButton>
            </Tooltip>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

<TextField select label="وضعیت" value={filters.status || ""} onChange={e => onChange({ ...filters, status: e.target.value })}>
  <MenuItem value="">همه</MenuItem>
  <MenuItem value="active">فعال</MenuItem>
  <MenuItem value="archived">آرشیو شده</MenuItem>
</TextField>