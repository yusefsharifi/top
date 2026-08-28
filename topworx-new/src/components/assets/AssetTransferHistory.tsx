import React from "react";
import { Box, Typography, List, ListItem, ListItemText, Button } from "@mui/material";

export const AssetTransferHistory: React.FC<{
  transfers: { id: string; date: string; from: string; to: string; description?: string }[];
  onAdd: (data: any) => void;
}> = ({ transfers, onAdd }) => (
  <Box>
    <Typography variant="h6" mb={2}>سوابق نقل و انتقالات</Typography>
    <List>
      {transfers.map(t => (
        <ListItem key={t.id}>
          <ListItemText
            primary={`از "${t.from}" به "${t.to}" - ${new Date(t.date).toLocaleDateString("fa-IR")}`}
            secondary={t.description}
          />
        </ListItem>
      ))}
    </List>
    <Button variant="outlined" size="small" sx={{ mt: 1 }}>ثبت انتقال جدید</Button>
  </Box>
);