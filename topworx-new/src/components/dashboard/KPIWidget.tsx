import React from "react";
import { Paper, Typography, Box } from "@mui/material";
import * as MuiIcons from "@mui/icons-material";

export const KPIWidget: React.FC<{ title: string; value: string | number; icon: string; color?: string }> = ({
  title, value, icon, color = "#1976d2"
}) => {
  const Icon = MuiIcons[icon as keyof typeof MuiIcons] || MuiIcons["Info"];
  return (
    <Paper sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
      <Box sx={{ bgcolor: color, color: "#fff", borderRadius: "50%", p: 1 }}>
        <Icon fontSize="large" />
      </Box>
      <Box>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="h5" fontWeight="bold">{value}</Typography>
      </Box>
    </Paper>
  );
};