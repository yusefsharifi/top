import React from "react";
import { Dialog, DialogTitle, DialogContent, Box } from "@mui/material";
import { Document } from "../../api/documents/types";

export const DocumentPreview: React.FC<{ doc: Document | null; onClose: () => void }> = ({ doc, onClose }) => {
  if (!doc) return null;
  return (
    <Dialog open={!!doc} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{doc.name}</DialogTitle>
      <DialogContent>
        {doc.type === "pdf" ? (
          <iframe src={doc.url} width="100%" height="600px" title={doc.name} />
        ) : doc.type.startsWith("image") ? (
          <Box display="flex" justifyContent="center"><img src={doc.url} alt={doc.name} style={{ maxWidth: "100%", maxHeight: 500 }} /></Box>
        ) : (
          <a href={doc.url} target="_blank" rel="noopener noreferrer">دانلود فایل</a>
        )}
      </DialogContent>
    </Dialog>
  );
};