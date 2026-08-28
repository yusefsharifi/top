import React from "react";
import { Grid, Paper, Typography, Box, Skeleton } from "@mui/material";
import { KPIWidget } from "../../components/dashboard/KPIWidget";
import { ChartWidget } from "../../components/dashboard/ChartWidget";
import { useDashboardData } from "../../api/dashboard";

export const Dashboard: React.FC = () => {
  const { data, isLoading } = useDashboardData();

  return (
    <Box p={2}>
      <Typography variant="h4" mb={3}>داشبورد مدیریتی</Typography>
      <Grid container spacing={2}>
        {/* KPI Widgets */}
        {(isLoading ? Array(4).fill(null) : data?.kpis).map((kpi, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            {isLoading ? (
              <Skeleton variant="rectangular" height={100} />
            ) : (
              <KPIWidget title={kpi.title} value={kpi.value} icon={kpi.icon} color={kpi.color} />
            )}
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={2} mt={1}>
        {/* Chart Widgets */}
        {(isLoading ? Array(2).fill(null) : data?.charts).map((chart, idx) => (
          <Grid item xs={12} md={6} key={idx}>
            {isLoading ? (
              <Skeleton variant="rectangular" height={300} />
            ) : (
              <ChartWidget title={chart.title} data={chart.data} type={chart.type} />
            )}
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};