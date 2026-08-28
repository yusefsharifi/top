import React from "react";
import { Box, Typography, Grid } from "@mui/material";
import { WidgetManager } from "../../components/dashboard/WidgetManager";
import { NotificationWidget } from "../../components/dashboard/NotificationWidget";
import { TaskWidget } from "../../components/dashboard/TaskWidget";
import { CalendarWidget } from "../../components/dashboard/CalendarWidget";
import { QuickLinksWidget } from "../../components/dashboard/QuickLinksWidget";

export const Dashboard: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        داشبورد مدیریتی
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <WidgetManager />
        </Grid>
        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <NotificationWidget />
            </Grid>
            <Grid item xs={12}>
              <TaskWidget />
            </Grid>
            <Grid item xs={12}>
              <CalendarWidget />
            </Grid>
            <Grid item xs={12}>
              <QuickLinksWidget />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
}; 