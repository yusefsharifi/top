import React from "react";
import { Paper, Typography, Box } from "@mui/material";
import * as MuiIcons from "@mui/icons-material";

export interface SalesKPIWidgetProps {
  icon: keyof typeof MuiIcons;
  value: number | string;
  title: string;
  description?: string;
  color?: string;
}

export const SalesKPIWidget: React.FC<SalesKPIWidgetProps> = ({ icon, value, title, description, color }) => {
  const Icon = MuiIcons[icon] || MuiIcons.BarChart;
  return (
    <Paper sx={{ p: 2, display: "flex", alignItems: "center", gap: 2, minWidth: 220, bgcolor: color || "white" }} elevation={3}>
      <Box>
        <Icon sx={{ fontSize: 40, color: color || "primary.main" }} />
      </Box>
      <Box>
        <Typography variant="h5" fontWeight={700}>{value}</Typography>
        <Typography variant="subtitle1" color="text.secondary">{title}</Typography>
        {description && <Typography variant="caption" color="text.secondary">{description}</Typography>}
      </Box>
    </Paper>
  );
}; 