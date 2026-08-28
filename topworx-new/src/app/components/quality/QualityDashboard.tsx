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
} from '@mui/material';
import {
  Quality,
  CheckCircle,
  Warning,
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
  Security,
  Speed,
} from '@mui/icons-material';

const mockQualityData = {
  totalInspections: 1250,
  passedInspections: 1180,
  failedInspections: 70,
  qualityScore: 94.4,
  defectRate: 5.6,
  topIssues: [
    { name: 'نقص در بسته‌بندی', count: 25, severity: 'medium' },
    { name: 'مشکل در رنگ‌آمیزی', count: 18, severity: 'high' },
    { name: 'عدم تطابق اندازه', count: 12, severity: 'low' },
    { name: 'نقص در عملکرد', count: 8, severity: 'critical' },
  ],
  qualityByDepartment: [
    { department: 'تولید', score: 96.2, inspections: 450 },
    { department: 'مونتاژ', score: 93.8, inspections: 320 },
    { department: 'بسته‌بندی', score: 91.5, inspections: 280 },
    { department: 'کنترل کیفیت', score: 98.1, inspections: 200 },
  ],
  recentInspections: [
    {
      id: 'INS-001',
      product: 'لپ‌تاپ Dell XPS 13',
      inspector: 'علی احمدی',
      result: 'passed',
      score: 95,
      date: '1402/11/15',
      notes: 'کیفیت عالی، تمام تست‌ها موفق',
    },
    {
      id: 'INS-002',
      product: 'ماوس بی‌سیم Logitech',
      inspector: 'فاطمه محمدی',
      result: 'failed',
      score: 65,
      date: '1402/11/14',
      notes: 'مشکل در عملکرد دکمه‌ها',
    },
    {
      id: 'INS-003',
      product: 'کیف چرمی مردانه',
      inspector: 'محمد رضایی',
      result: 'passed',
      score: 92,
      date: '1402/11/13',
      notes: 'کیفیت خوب، نیاز به بهبود جزئی',
    },
  ],
  qualityTrend: [
    { month: 'مهر', score: 91.5 },
    { month: 'آبان', score: 93.2 },
    { month: 'آذر', score: 92.8 },
    { month: 'دی', score: 94.1 },
    { month: 'بهمن', score: 94.4 },
    { month: 'اسفند', score: 95.2 },
  ],
  defectCategories: [
    { category: 'ظاهری', count: 35, percentage: 50 },
    { category: 'عملکردی', count: 20, percentage: 28.6 },
    { category: 'بسته‌بندی', count: 10, percentage: 14.3 },
    { category: 'سایر', count: 5, percentage: 7.1 },
  ],
};

const inspectionResults = [
  { value: 'passed', label: 'تأیید شده', color: 'success' },
  { value: 'failed', label: 'رد شده', color: 'error' },
  { value: 'conditional', label: 'مشروط', color: 'warning' },
  { value: 'pending', label: 'در انتظار', color: 'info' },
];

const severityLevels = [
  { value: 'critical', label: 'بحرانی', color: 'error' },
  { value: 'high', label: 'بالا', color: 'warning' },
  { value: 'medium', label: 'متوسط', color: 'info' },
  { value: 'low', label: 'کم', color: 'success' },
];

export const QualityDashboard: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [openDialog, setOpenDialog] = useState(false);

  const getResultColor = (result: string) => {
    const inspectionResult = inspectionResults.find(r => r.value === result);
    return inspectionResult ? inspectionResult.color : 'default';
  };

  const getResultText = (result: string) => {
    const inspectionResult = inspectionResults.find(r => r.value === result);
    return inspectionResult ? inspectionResult.label : 'نامشخص';
  };

  const getSeverityColor = (severity: string) => {
    const severityLevel = severityLevels.find(s => s.value === severity);
    return severityLevel ? severityLevel.color : 'default';
  };

  const getSeverityText = (severity: string) => {
    const severityLevel = severityLevels.find(s => s.value === severity);
    return severityLevel ? severityLevel.label : 'نامشخص';
  };

  const formatPercentage = (value: number) => {
    return value.toFixed(1) + '%';
  };

  const getQualityColor = (score: number) => {
    if (score >= 95) return 'success';
    if (score >= 85) return 'primary';
    if (score >= 75) return 'warning';
    return 'error';
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          داشبورد کیفیت
        </Typography>
        <Box display="flex" gap={1}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>دوره</InputLabel>
            <Select
              value={selectedPeriod}
              label="دوره"
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              <MenuItem value="week">هفته</MenuItem>
              <MenuItem value="month">ماه</MenuItem>
              <MenuItem value="quarter">فصل</MenuItem>
              <MenuItem value="year">سال</MenuItem>
            </Select>
          </FormControl>
          <IconButton>
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="primary">
                    {mockQualityData.qualityScore}%
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    امتیاز کیفیت
                  </Typography>
                </Box>
                <Quality sx={{ fontSize: 40, color: 'primary.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUp color="success" sx={{ mr: 0.5 }} />
                <Typography variant="body2" color="success.main">
                  +2.1% نسبت به ماه قبل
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
                    {mockQualityData.passedInspections}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    بازرسی‌های موفق
                  </Typography>
                </Box>
                <CheckCircle sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <Typography variant="body2" color="success.main">
                  {formatPercentage((mockQualityData.passedInspections / mockQualityData.totalInspections) * 100)} موفقیت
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
                    {mockQualityData.failedInspections}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    بازرسی‌های ناموفق
                  </Typography>
                </Box>
                <Error sx={{ fontSize: 40, color: 'error' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <Typography variant="body2" color="error">
                  {formatPercentage(mockQualityData.defectRate)} نرخ نقص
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
                    {mockQualityData.totalInspections}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    کل بازرسی‌ها
                  </Typography>
                </Box>
                <Assessment sx={{ fontSize: 40, color: 'info.main' }} />
              </Box>
              <Box display="flex" alignItems="center" mt={1}>
                <Typography variant="body2" color="info.main">
                  این ماه
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quality Alerts */}
      {mockQualityData.failedInspections > 50 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {mockQualityData.failedInspections} بازرسی ناموفق وجود دارد که نیاز به بررسی فوری دارد!
        </Alert>
      )}

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Quality Trend Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                  روند کیفیت
                </Typography>
                <IconButton size="small">
                  <TrendingUp />
                </IconButton>
              </Box>
              <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="body2" color="textSecondary">
                  نمودار روند کیفیت در 6 ماه گذشته
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Quality by Department */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                کیفیت بر اساس بخش
              </Typography>
              <Box>
                {mockQualityData.qualityByDepartment.map((dept, index) => (
                  <Box key={index} sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">{dept.department}</Typography>
                      <Typography variant="body2" fontWeight="bold" color={getQualityColor(dept.score) + '.main'}>
                        {dept.score}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={dept.score}
                      color={getQualityColor(dept.score) as any}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="caption" color="textSecondary">
                      {dept.inspections} بازرسی
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Issues and Recent Inspections */}
      <Grid container spacing={3}>
        {/* Top Issues */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                  مشکلات برتر
                </Typography>
                <Button size="small" startIcon={<Add />}>
                  مشاهده همه
                </Button>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>مشکل</TableCell>
                      <TableCell align="right">تعداد</TableCell>
                      <TableCell>شدت</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {mockQualityData.topIssues.map((issue, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {issue.name}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip label={issue.count} size="small" color="primary" />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getSeverityText(issue.severity)}
                            color={getSeverityColor(issue.severity) as any}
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

        {/* Recent Inspections */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                  بازرسی‌های اخیر
                </Typography>
                <Button size="small" startIcon={<Add />}>
                  مشاهده همه
                </Button>
              </Box>
              <Box>
                {mockQualityData.recentInspections.map((inspection, index) => (
                  <Box
                    key={index}
                    sx={{
                      p: 2,
                      mb: 1,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                    }}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2" fontWeight="bold">
                        {inspection.id}
                      </Typography>
                      <Chip
                        label={getResultText(inspection.result)}
                        color={getResultColor(inspection.result) as any}
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" color="textSecondary" mb={1}>
                      {inspection.product} - {inspection.inspector}
                    </Typography>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box display="flex" alignItems="center" gap={1}>
                        <Rating value={inspection.score / 20} readOnly size="small" />
                        <Typography variant="body2" color={getQualityColor(inspection.score) + '.main'}>
                          {inspection.score}/100
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="textSecondary">
                        {inspection.date}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Defect Categories */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          دسته‌بندی نقص‌ها
        </Typography>
        <Grid container spacing={2}>
          {mockQualityData.defectCategories.map((category, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  {category.count}
                </Typography>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  {category.category}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={category.percentage}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" color="textSecondary">
                  {formatPercentage(category.percentage)}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}; 