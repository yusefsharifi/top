// topworx-new/src/core/notifications/NotificationSnackbarProvider.tsx
import React, { createContext, useContext, useState } from "react";
import { Snackbar, Alert } from "@mui/material";

type NotificationSnackbarContextType = {
  showNotification: (msg: string, severity?: "info" | "success" | "warning" | "error") => void;
};

const NotificationSnackbarContext = createContext<NotificationSnackbarContextType>({
  showNotification: () => {},
});

export const useNotificationSnackbar = () => useContext(NotificationSnackbarContext);

export const NotificationSnackbarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState<"info" | "success" | "warning" | "error">("info");

  const showNotification = (msg: string, sev: "info" | "success" | "warning" | "error" = "info") => {
    setMessage(msg);
    setSeverity(sev);
    setOpen(true);
  };

  return (
    <NotificationSnackbarContext.Provider value={{ showNotification }}>
      {children}
      <Snackbar open={open} autoHideDuration={4000} onClose={() => setOpen(false)}>
        <Alert severity={severity} onClose={() => setOpen(false)}>{message}</Alert>
      </Snackbar>
    </NotificationSnackbarContext.Provider>
  );
};