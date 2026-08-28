import React from "react";
import { Box, Typography, Table, TableHead, TableRow, TableCell, TableBody, Button } from "@mui/material";

export const EmployeeAttendance: React.FC<{
  attendance: { date: string; type: "present" | "absent" | "leave"; description?: string }[];
  onAdd: (data: any) => void;
}> = ({ attendance, onAdd }) => (
  <Box>
    <Typography variant="h6" mb={2}>حضور و غیاب / مرخصی‌ها</Typography>
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>تاریخ</TableCell>
          <TableCell>نوع</TableCell>
          <TableCell>توضیحات</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {attendance.map(a => (
          <TableRow key={a.date}>
            <TableCell>{a.date}</TableCell>
            <TableCell>
              {a.type === "present" ? "حاضر" : a.type === "absent" ? "غایب" : "مرخصی"}
            </TableCell>
            <TableCell>{a.description}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    <Button variant="outlined" size="small" sx={{ mt: 1 }}>ثبت مرخصی/حضور جدید</Button>
  </Box>
);