import React from "react";
import { Box, Typography, List, ListItem, ListItemText, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from "@mui/material";

export const AssetMaintenanceHistory: React.FC<{
  history: { id: string; date: string; type: string; description?: string }[];
  onAdd: (data: any) => void;
}> = ({ history, onAdd }) => {
  // فرم افزودن تعمیر/سرویس جدید (ساده)
  // ...
  return (
    <Box>
      <Typography variant="h6" mb={2}>سوابق تعمیرات و سرویس‌ها</Typography>
      <List>
        {history.map(h => (
          <ListItem key={h.id}>
            <ListItemText
              primary={`${h.type} - ${new Date(h.date).toLocaleDateString("fa-IR")}`}
              secondary={h.description}
            />
          </ListItem>
        ))}
      </List>
      <Button variant="outlined" size="small" sx={{ mt: 1 }}>ثبت سرویس/تعمیر جدید</Button>
    </Box>
  );
};