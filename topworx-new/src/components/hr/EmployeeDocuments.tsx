// topworx-new/src/components/hr/EmployeeDocuments.tsx
import React from "react";
import { Box, Typography, List, ListItem, ListItemText, Button } from "@mui/material";

export const EmployeeDocuments: React.FC<{
  documents: { id: string; name: string; url: string }[];
  onUpload: (file: File) => void;
}> = ({ documents, onUpload }) => (
  <Box>
    <Typography variant="h6" mb={2}>مدارک پرسنلی</Typography>
    <List>
      {documents.map(d => (
        <ListItem key={d.id}>
          <ListItemText
            primary={d.name}
            secondary={<a href={d.url} target="_blank" rel="noopener noreferrer">مشاهده/دانلود</a>}
          />
        </ListItem>
      ))}
    </List>
    <Button variant="outlined" size="small" sx={{ mt: 1 }} component="label">
      بارگذاری مدرک جدید
      <input type="file" hidden onChange={e => e.target.files && onUpload(e.target.files[0])} />
    </Button>
  </Box>
);