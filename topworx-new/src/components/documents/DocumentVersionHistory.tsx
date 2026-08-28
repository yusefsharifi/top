import React from "react";
import { Dialog, DialogTitle, DialogContent, List, ListItem, ListItemText, Button } from "@mui/material";
import { Document } from "../../api/documents/types";

export const DocumentVersionHistory: React.FC<{
  doc: Document | null;
  onClose: () => void;
}> = ({ doc, onClose }) => {
  if (!doc || !doc.history) return null;
  return (
    <Dialog open={!!doc} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>تاریخچه نسخه‌های {doc.name}</DialogTitle>
      <DialogContent>
        <List>
          {doc.history.map((ver) => (
            <ListItem key={ver.version} secondaryAction={
              <Button href={ver.url} target="_blank" size="small">دانلود</Button>
            }>
              <ListItemText
                primary={`نسخه ${ver.version}`}
                secondary={`تاریخ: ${new Date(ver.updatedAt).toLocaleString("fa-IR")}`}
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>
    </Dialog>
  );
};