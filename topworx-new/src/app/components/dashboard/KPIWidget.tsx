import React from "react";
import { Paper, Typography, Box, Skeleton } from "@mui/material";
import * as MuiIcons from "@mui/icons-material";

export interface KPIWidgetProps {
  title: string;
  value: string | number;
  icon?: keyof typeof MuiIcons;
  color?: string;
  loading?: boolean;
  description?: string;
}

export const KPIWidget: React.FC<KPIWidgetProps> = ({
  title,
  value,
  icon = "TrendingUp",
  color = "#1976d2",
  loading = false,
  description,
}) => {
  const Icon = MuiIcons[icon] || MuiIcons["TrendingUp"];
  return (
    <Paper
      sx={{
        p: 2,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        height: 140,
        borderRight: `6px solid ${color}`,
        boxShadow: 2,
        borderRadius: 3,
        minWidth: 200,
      }}
      elevation={3}
    >
      <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
        <Box
          sx={{
            bgcolor: color,
            color: "#fff",
            borderRadius: 2,
            p: 1,
            mr: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: 36,
            minHeight: 36,
          }}
        >
          <Icon fontSize="medium" />
        </Box>
        <Typography variant="subtitle1" fontWeight={700} color="text.secondary">
          {title}
        </Typography>
      </Box>
      {loading ? (
        <Skeleton variant="text" width={80} height={40} />
      ) : (
        <Typography variant="h4" fontWeight={800} color={color} sx={{ mb: 0.5 }}>
          {value}
        </Typography>
      )}
      {description && (
        <Typography variant="caption" color="text.secondary">
          {description}
        </Typography>
      )}
    </Paper>
  );
}; 