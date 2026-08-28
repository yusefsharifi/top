import React from "react";
import { Box, Grid, Typography, Stack, Paper } from "@mui/material";
import { SalesKPIWidget } from "../../app/components/crm/SalesKPIWidget";
import { SalesChartWidget } from "../../app/components/crm/SalesChartWidget";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PeopleIcon from "@mui/icons-material/People";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";

const kpis = [
  { icon: "TrendingUp", value: 24, title: "فرصت‌های فعال" },
  { icon: "People", value: 12, title: "مشتریان جدید" },
  { icon: "MonetizationOn", value: "2,350,000", title: "فروش ماه جاری (تومان)" },
  { icon: "AssignmentTurnedIn", value: "68%", title: "نرخ تبدیل" },
];

const salesData = [
  { month: "فروردین", sales: 1200000 },
  { month: "اردیبهشت", sales: 1350000 },
  { month: "خرداد", sales: 980000 },
  { month: "تیر", sales: 1450000 },
  { month: "مرداد", sales: 1600000 },
  { month: "شهریور", sales: 1100000 },
];

const conversionData = [
  { stage: "سرنخ", count: 40 },
  { stage: "مذاکره", count: 25 },
  { stage: "پیشنهاد", count: 18 },
  { stage: "توافق", count: 12 },
  { stage: "برنده", count: 8 },
  { stage: "باخته", count: 7 },
];

const reminders = [
  { id: 1, title: "پیگیری فرصت مذاکره با شرکت الف", due: "1403/03/20" },
  { id: 2, title: "تماس با مشتری جدید: شرکت ب", due: "1403/03/22" },
  { id: 3, title: "ارسال پیش‌فاکتور به شرکت ج", due: "1403/03/25" },
];

export const SalesDashboard: React.FC = () => {
  return (
    <Box p={2}>
      <Typography variant="h4" gutterBottom align="right">داشبورد فروش و CRM</Typography>
      <Grid container spacing={2}>
        {kpis.map((kpi, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <SalesKPIWidget {...kpi} />
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={12} md={7}>
          <SalesChartWidget type="line" data={salesData} title="روند فروش ماهانه" dataKey="month" valueKey="sales" />
        </Grid>
        <Grid item xs={12} md={5}>
          <SalesChartWidget type="bar" data={conversionData} title="تعداد فرصت در هر مرحله" dataKey="stage" valueKey="count" />
        </Grid>
      </Grid>
      <Grid container spacing={2} mt={1}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} mb={1}>یادآوری‌های مهم</Typography>
            <Stack spacing={1}>
              {reminders.map(r => (
                <Box key={r.id} display="flex" justifyContent="space-between" alignItems="center">
                  <Typography>{r.title}</Typography>
                  <Typography color="text.secondary" fontSize={13}>{r.due}</Typography>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} mb={1}>فرصت‌های باز</Typography>
            <Stack spacing={1}>
              <Typography>شرکت الف - مذاکره</Typography>
              <Typography>شرکت ب - پیشنهاد</Typography>
              <Typography>شرکت ج - سرنخ</Typography>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}; 