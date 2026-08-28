import React from "react";
import { Dialog, DialogTitle, DialogContent, List, ListItem, ListItemText, Button } from "@mui/material";
import { Contract } from "../../api/contracts/types";

export const ContractVersionHistory: React.FC<{
  contract: Contract | null;
  onClose: () => void;
}> = ({ contract, onClose }) => {
  if (!contract || !contract.history) return null;
  return (
    <Dialog open={!!contract} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>تاریخچه نسخه‌های {contract.title}</DialogTitle>
      <DialogContent>
        <List>
          {contract.history.map((ver) => (
            <ListItem key={ver.version} secondaryAction={
              <Button href={ver.fileUrl} target="_blank" size="small">دانلود</Button>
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