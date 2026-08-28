import React from "react";
import { Paper, Typography, Box, Button, Stack } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AssignmentIcon from "@mui/icons-material/Assignment";
import PeopleIcon from "@mui/icons-material/People";
import EventIcon from "@mui/icons-material/Event";
import { useNavigate } from "react-router-dom";

const links = [
  { label: "داشبورد", icon: <DashboardIcon />, to: "/dashboard" },
  { label: "وظایف", icon: <AssignmentIcon />, to: "/tasks" },
  { label: "مشتریان", icon: <PeopleIcon />, to: "/crm/customers" },
  { label: "تقویم", icon: <EventIcon />, to: "/calendar" },
];

export const QuickLinksWidget: React.FC = () => {
  const navigate = useNavigate();
  return (
    <Paper sx={{ p: 2, minHeight: 120, borderRadius: 3, boxShadow: 2 }} elevation={3}>
      <Typography variant="subtitle1" fontWeight={700} color="text.secondary" sx={{ mb: 2 }}>
        لینک‌های سریع
      </Typography>
      <Stack direction="row" spacing={2}>
        {links.map((link) => (
          <Button
            key={link.label}
            variant="outlined"
            startIcon={link.icon}
            onClick={() => navigate(link.to)}
            sx={{ minWidth: 100 }}
          >
            {link.label}
          </Button>
        ))}
      </Stack>
    </Paper>
  );
}; 