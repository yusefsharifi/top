import React, { useState } from "react";
import { Box, TextField, IconButton, Paper } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";

export const MessageInput: React.FC<{ onSend: (msg: string) => void; disabled?: boolean }> = ({
  onSend,
  disabled,
}) => {
  const [value, setValue] = useState("");

  const handleSend = () => {
    if (value.trim()) {
      onSend(value);
      setValue("");
    }
  };

  return (
    <Paper sx={{ p: 1, display: "flex", alignItems: "center" }}>
      <TextField
        fullWidth
        size="small"
        placeholder="پیام خود را بنویسید..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
        disabled={disabled}
      />
      <IconButton color="primary" onClick={handleSend} disabled={disabled || !value.trim()}>
        <SendIcon />
      </IconButton>
    </Paper>
  );
};