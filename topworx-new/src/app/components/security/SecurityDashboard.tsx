import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Chip,
  IconButton,
  LinearProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Rating,
  Badge,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Security,
  Shield,
  Lock,
  Visibility,
  VisibilityOff,
  Warning,
  CheckCircle,
  Error,
  TrendingUp,
  TrendingDown,
  Assessment,
  FilterList,
  Refresh,
  Add,
  ExpandMore,
  Star,
  BugReport,
  Speed,
  History,
  Key,
  Person,
  Group,
} from '@mui/icons-material';

const mockSecurityData = {
  overallScore: 85,
  lastScan: '1402/11/15 14:30',
  totalThreats: 3,
  criticalThreats: 1,
  highThreats: 2,
  mediumThreats: 0,
  lowThreats: 0,
  securityEvents: [
    {
      id: 1,
      type: 'failed_login',
      severity: 'medium',
      user: 'user123',
      ip: '192.168.1.100',
      timestamp: '1402/11/15 14:25',
      description: 'تلاش ناموفق ورود به سیستم',
      status: 'investigating',
    },
    {
      id: 2,
      type: 'suspicious_activity',
      severity: 'high',
      user: 'admin',
      ip: '10.0.0.50',
      timestamp: '1402/11/15 13:45',
      description: 'فعالیت مشکوک در بخش مالی',
      status: 'resolved',
    },
    {
      id: 3,
      type: 'data_access',
      severity: 'low',
      user: 'manager1',
      ip: '172.16.0.25',
      timestamp: '1402/11/15 12:30',
      description: 'دسترسی به داده‌های حساس',
      status: 'normal',
    },
  ],
  moduleAccess: [
    { module: 'Dashboard', users: 150, admins: 5, lastAccess: '1402/11/15 15:00' },
    { module: 'CRM', users: 45, admins: 3, lastAccess: '1402/11/15 14:45' },
    { module: 'Inventory', users: 25, admins: 2, lastAccess: '1402/11/15 14:30' },
    { module: 'Finance', users: 15, admins: 2, lastAccess: '1402/11/15 14:15' },
    { module: 'HR', users: 20, admins: 2, lastAccess: '1402/11/15 14:00' },
    { module: 'Sales', users: 35, admins: 3, lastAccess: '1402/11/15 13:45' },
    { module: 'Purchase', users: 18, admins: 2, lastAccess: '1402/11/15 13:30' },
    { module: 'Procurement', users: 12, admins: 1, lastAccess: '1402/11/15 13:15' },
    { module: 'Quality', users: 15, admins: 2, lastAccess: '1402/11/15 13:00' },
    { module: 'Projects', users: 30, admins: 2, lastAccess: '1402/11/15 12:45' },
    { module: 'BI', users: 8, admins: 2, lastAccess: '1402/11/15 12:30' },
    { module: 'AI', users: 5, admins: 1, lastAccess: '1402/11/15 12:15' },
    { module: 'Reports', users: 25, admins: 3, lastAccess: '1402/11/15 12:00' },
    { module: 'Tasks', users: 40, admins: 2, lastAccess: '1402/11/15 11:45' },
    { module: 'Correspondence', users: 10, admins: 1, lastAccess: '1402/11/15 11:30' },
    { module: 'HSE', users: 12, admins: 2, lastAccess: '1402/11/15 11:15' },
    { module: 'Calendar', users: 60, admins: 2, lastAccess: '1402/11/15 11:00' },
    { module: 'Documents', users: 35, admins: 2, lastAccess: '1402/11/15 10:45' },
    { module: 'Settings', users: 3, admins: 3, lastAccess: '1402/11/15 10:30' },
  ],
  userRoles: [
    { role: 'Super Admin', users: 3, permissions: 'All', lastActivity: '1402/11/15 15:00' },
    { role: 'Module Admin', users: 25, permissions: 'Module Specific', lastActivity: '1402/11/15 14:45' },
    { role: 'Manager', users: 45, permissions: 'Department', lastActivity: '1402/11/15 14:30' },
    { role: 'User', users: 200, permissions: 'Limited', lastActivity: '1402/11/15 14:15' },
    { role: 'Guest', users: 15, permissions: 'Read Only', lastActivity: '1402/11/15 14:00' },
  ],
  securityMetrics: {
    totalUsers: 288,
    activeUsers: 245,
    failedLogins: 12,
    suspiciousActivities: 3,
    dataBreaches: 0,
    systemUptime: 99.8,
  },
};

const severityLevels = [
  { value: 'critical', label: 'بحرانی', color: 'error' },
  { value: 'high', label: 'بالا', color: 'warning' },
  { value: 'medium', label: 'متوسط', color: 'info' },
  { value: 'low', label: 'کم', color: 'success' },
];

const eventTypes = [
  { value: 'failed_login', label: 'ورود ناموفق', color: 'warning' },
  { value: 'suspicious_activity', label: 'فعالیت مشکوک', color: 'error' },
  { value: 'data_access', label: 'دسترسی به داده', color: 'info' },
  { value: 'system_change', label: 'تغییر سیستم', color: 'primary' },
];

export const SecurityDashboard: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('day');
  const [openDialog, setOpenDialog] = useState(false);

  const getSeverityColor = (severity: string) => {
    const severityLevel = severityLevels.find(s => s.value === severity);
    return severityLevel ? severityLevel.color : 'default';
  };

  const getSeverityText = (severity: string) => {
    const severityLevel = severityLevels.find(s => s.value === severity);
    return severityLevel ? severityLevel.label : 'نامشخص';
  };

  const getEventTypeColor = (type: string) => {
    const eventType = eventTypes.find(t => t.value === type);
    return eventType ? eventType.color : 'default';
  };

  const getEventTypeText = (type: string) => {
    const eventType = eventTypes.find(t => t.value === type);
    return eventType ? eventType.label : 'نامشخص';
  };

  const getSecurityScoreColor = (score: number) => {
    if (score >= 90) return 'success';
    if (score >= 70) return 'primary';
    if (score >= 50) return 'warning';
    return 'error';
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          داشبورد امنیت
        </Typography>
        <Box display="flex" gap={1}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>دوره</InputLabel>
            <Select
              value={selectedPeriod}
              label="دوره"
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              <MenuItem value="hour">ساعت</MenuItem>
              <MenuItem value="day">روز</MenuItem>
              <MenuItem value="week">هفته</MenuItem>
              <MenuItem value="month">ماه</MenuItem>
            </Select>
          </FormControl>
          <IconButton>
            <Refresh />
          </IconButton>
          <Button variant="contained" startIcon={<Shield />}>
            اسکن امنیتی
          </Button>
        </Box>
      </Box>

      {/* Key Security Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color={getSecurityScoreColor(mockSecurityData.overallScore) + '.main'}>
                    {mockSecurityData.overallScore}%
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    امتیاز امنیتی
                  </Typography>
                </Box>
                <Security sx={{ fontSize: 40, color: getSecurityScoreColor(mockSecurityData.overallScore) + '.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUp color="success" sx={{ mr: 0.5 }} />
                <Typography variant="body2" color="success.main">
                  +5% نسبت به هفته قبل
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="error">
                    {mockSecurityData.totalThreats}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    تهدیدات شناسایی شده
                  </Typography>
                </Box>
                <Warning sx={{ fontSize: 40, color: 'error' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <Typography variant="body2" color="error">
                  {mockSecurityData.criticalThreats} بحرانی
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="success.main">
                    {mockSecurityData.securityMetrics.activeUsers}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    کاربران فعال
                  </Typography>
                </Box>
                <Person sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <Typography variant="body2" color="success.main">
                  از {mockSecurityData.securityMetrics.totalUsers} کاربر کل
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="info.main">
                    {mockSecurityData.securityMetrics.systemUptime}%
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    در دسترس بودن سیستم
                  </Typography>
                </Box>
                <CheckCircle sx={{ fontSize: 40, color: 'info.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <Typography variant="body2" color="info.main">
                  بدون قطعی در 30 روز گذشته
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Security Alerts */}
      {mockSecurityData.criticalThreats > 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {mockSecurityData.criticalThreats} تهدید بحرانی شناسایی شده که نیاز به بررسی فوری دارد!
        </Alert>
      )}

      {/* Security Events and Module Access */}
      <Grid container spacing={3}>
        {/* Security Events */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                  رویدادهای امنیتی
                </Typography>
                <Button size="small" startIcon={<Add />}>
                  مشاهده همه
                </Button>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>نوع</TableCell>
                      <TableCell>کاربر</TableCell>
                      <TableCell>شدت</TableCell>
                      <TableCell>وضعیت</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {mockSecurityData.securityEvents.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {getEventTypeText(event.type)}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {event.timestamp}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{event.user}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {event.ip}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getSeverityText(event.severity)}
                            color={getSeverityColor(event.severity) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={event.status === 'resolved' ? 'حل شده' : event.status === 'investigating' ? 'در حال بررسی' : 'عادی'}
                            color={event.status === 'resolved' ? 'success' : event.status === 'investigating' ? 'warning' : 'info'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Module Access Overview */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                دسترسی به ماژول‌ها
              </Typography>
              <Box>
                {mockSecurityData.moduleAccess.slice(0, 8).map((module, index) => (
                  <Box key={index} sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2" fontWeight="bold">
                        {module.module}
                      </Typography>
                      <Typography variant="body2" color="primary">
                        {module.users + module.admins} کاربر
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={((module.users + module.admins) / mockSecurityData.securityMetrics.totalUsers) * 100}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                    <Box display="flex" justifyContent="space-between" mt={0.5}>
                      <Typography variant="caption" color="textSecondary">
                        {module.admins} ادمین
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {module.lastAccess}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* User Roles and Permissions */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          نقش‌های کاربری و دسترسی‌ها
        </Typography>
        <Grid container spacing={3}>
          {mockSecurityData.userRoles.map((role, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Paper sx={{ p: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6" color="primary">
                    {role.role}
                  </Typography>
                  <Chip label={`${role.users} کاربر`} size="small" color="primary" />
                </Box>
                <Typography variant="body2" color="textSecondary" mb={2}>
                  دسترسی: {role.permissions}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  آخرین فعالیت: {role.lastActivity}
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Button variant="outlined" size="small" fullWidth>
                    مدیریت دسترسی‌ها
                  </Button>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Security Metrics Details */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          آمار امنیتی
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {mockSecurityData.securityMetrics.failedLogins}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                ورودهای ناموفق
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(mockSecurityData.securityMetrics.failedLogins / mockSecurityData.securityMetrics.totalUsers) * 100}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error" gutterBottom>
                {mockSecurityData.securityMetrics.suspiciousActivities}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                فعالیت‌های مشکوک
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(mockSecurityData.securityMetrics.suspiciousActivities / mockSecurityData.securityMetrics.totalUsers) * 100}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {mockSecurityData.securityMetrics.dataBreaches}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                نقض داده‌ها
              </Typography>
              <LinearProgress
                variant="determinate"
                value={0}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                {mockSecurityData.securityMetrics.systemUptime}%
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                در دسترس بودن
              </Typography>
              <LinearProgress
                variant="determinate"
                value={mockSecurityData.securityMetrics.systemUptime}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}; 