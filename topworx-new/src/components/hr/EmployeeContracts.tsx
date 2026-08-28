import React from "react";
import { Box, Typography, List, ListItem, ListItemText, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from "@mui/material";

export const EmployeeContracts: React.FC<{
  contracts: { id: string; type: string; start: string; end: string; fileUrl?: string }[];
  onAdd: (data: any) => void;
}> = ({ contracts, onAdd }) => {
  // فرم افزودن قرارداد جدید (ساده)
  // ...
  return (
    <Box>
      <Typography variant="h6" mb={2}>قراردادها و سوابق شغلی</Typography>
      <List>
        {contracts.map(c => (
          <ListItem key={c.id}>
            <ListItemText
              primary={`${c.type} (${c.start} تا ${c.end})`}
              secondary={c.fileUrl && <a href={c.fileUrl} target="_blank" rel="noopener noreferrer">دانلود فایل</a>}
            />
          </ListItem>
        ))}
      </List>
      {/* دکمه افزودن قرارداد جدید */}
      <Button variant="outlined" size="small" sx={{ mt: 1 }}>افزودن قرارداد جدید</Button>
    </Box>
  );
};