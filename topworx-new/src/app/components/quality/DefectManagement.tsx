import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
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
  Chip,
  IconButton,
  LinearProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Rating,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
  Divider,
  Badge,
} from '@mui/material';
import {
  BugReport,
  Add,
  Edit,
  Visibility,
  CheckCircle,
  Error,
  Warning,
  Pending,
  ExpandMore,
  Star,
  Security,
  Speed,
  FilterList,
  Refresh,
  Print,
  Email,
  Assignment,
  Person,
  Schedule,
  PriorityHigh,
} from '@mui/icons-material';

const mockDefects = [
  {
    id: 'DEF-001',
    title: 'نقص در بسته‌بندی محصولات',
    category: 'بسته‌بندی',
    severity: 'medium',
    status: 'resolved',
    priority: 'high',
    reportedBy: 'علی احمدی',
    assignedTo: 'فاطمه محمدی',
    reportedDate: '1402/11/15',
    resolvedDate: '1402/11/18',
    product: 'لپ‌تاپ Dell XPS 13',
    batch: 'BATCH-2024-001',
    description: 'مشکل در بسته‌بندی محصولات که باعث آسیب به محصول می‌شود.',
    rootCause: 'عدم کنترل کیفیت در خط بسته‌بندی',
    solution: 'بهبود فرآیند بسته‌بندی و اضافه کردن کنترل‌های بیشتر',
    impact: 'تأثیر متوسط بر رضایت مشتری',
    cost: 2500000,
    timeSpent: '8 ساعت',
    attachments: ['photo1.jpg', 'report.pdf'],
    history: [
      { date: '1402/11/15', action: 'گزارش شد', user: 'علی احمدی', status: 'open' },
      { date: '1402/11/16', action: 'تخصیص داده شد', user: 'مدیر کیفیت', status: 'assigned' },
      { date: '1402/11/17', action: 'تحلیل علت ریشه', user: 'فاطمه محمدی', status: 'investigating' },
      { date: '1402/11/18', action: 'حل شد', user: 'فاطمه محمدی', status: 'resolved' },
    ],
  },
  {
    id: 'DEF-002',
    title: 'مشکل در عملکرد دکمه‌های ماوس',
    category: 'عملکردی',
    severity: 'high',
    status: 'investigating',
    priority: 'critical',
    reportedBy: 'محمد رضایی',
    assignedTo: 'احمد کریمی',
    reportedDate: '1402/11/14',
    resolvedDate: null,
    product: 'ماوس بی‌سیم Logitech',
    batch: 'BATCH-2024-002',
    description: 'دکمه‌های ماوس به درستی کار نمی‌کنند و گاهی گیر می‌کنند.',
    rootCause: 'مشکل در طراحی مکانیکی دکمه‌ها',
    solution: 'بازبینی طراحی و بهبود کیفیت مواد',
    impact: 'تأثیر بالا بر عملکرد محصول',
    cost: 5000000,
    timeSpent: '12 ساعت',
    attachments: ['video1.mp4', 'analysis.pdf'],
    history: [
      { date: '1402/11/14', action: 'گزارش شد', user: 'محمد رضایی', status: 'open' },
      { date: '1402/11/15', action: 'تخصیص داده شد', user: 'مدیر کیفیت', status: 'assigned' },
      { date: '1402/11/16', action: 'تحلیل علت ریشه', user: 'احمد کریمی', status: 'investigating' },
    ],
  },
  {
    id: 'DEF-003',
    title: 'مشکل در رنگ‌آمیزی کیف',
    category: 'ظاهری',
    severity: 'low',
    status: 'open',
    priority: 'medium',
    reportedBy: 'زهرا احمدی',
    assignedTo: null,
    reportedDate: '1402/11/13',
    resolvedDate: null,
    product: 'کیف چرمی مردانه',
    batch: 'BATCH-2024-003',
    description: 'رنگ‌آمیزی کیف یکنواخت نیست و لکه‌هایی دارد.',
    rootCause: null,
    solution: null,
    impact: 'تأثیر کم بر ظاهر محصول',
    cost: 1000000,
    timeSpent: '2 ساعت',
    attachments: ['photo2.jpg'],
    history: [
      { date: '1402/11/13', action: 'گزارش شد', user: 'زهرا احمدی', status: 'open' },
    ],
  },
];

const defectCategories = [
  { value: 'appearance', label: 'ظاهری', color: 'info' },
  { value: 'functional', label: 'عملکردی', color: 'error' },
  { value: 'packaging', label: 'بسته‌بندی', color: 'warning' },
  { value: 'safety', label: 'ایمنی', color: 'error' },
  { value: 'performance', label: 'عملکرد', color: 'primary' },
  { value: 'other', label: 'سایر', color: 'default' },
];

const defectStatuses = [
  { value: 'open', label: 'باز', color: 'error' },
  { value: 'assigned', label: 'تخصیص داده شده', color: 'warning' },
  { value: 'investigating', label: 'در حال بررسی', color: 'info' },
  { value: 'resolved', label: 'حل شده', color: 'success' },
  { value: 'closed', label: 'بسته', color: 'default' },
];

const severityLevels = [
  { value: 'low', label: 'کم', color: 'success' },
  { value: 'medium', label: 'متوسط', color: 'warning' },
  { value: 'high', label: 'بالا', color: 'error' },
  { value: 'critical', label: 'بحرانی', color: 'error' },
];

const priorityLevels = [
  { value: 'low', label: 'کم', color: 'success' },
  { value: 'medium', label: 'متوسط', color: 'warning' },
  { value: 'high', label: 'بالا', color: 'error' },
  { value: 'critical', label: 'بحرانی', color: 'error' },
];

export const DefectManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDefect, setSelectedDefect] = useState<any>(null);
  const [newDefect, setNewDefect] = useState({
    title: '',
    category: '',
    severity: 'medium',
    priority: 'medium',
    description: '',
    product: '',
    batch: '',
  });

  const getCategoryColor = (category: string) => {
    const defectCategory = defectCategories.find(c => c.value === category);
    return defectCategory ? defectCategory.color : 'default';
  };

  const getCategoryText = (category: string) => {
    const defectCategory = defectCategories.find(c => c.value === category);
    return defectCategory ? defectCategory.label : 'نامشخص';
  };

  const getStatusColor = (status: string) => {
    const defectStatus = defectStatuses.find(s => s.value === status);
    return defectStatus ? defectStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const defectStatus = defectStatuses.find(s => s.value === status);
    return defectStatus ? defectStatus.label : 'نامشخص';
  };

  const getSeverityColor = (severity: string) => {
    const severityLevel = severityLevels.find(s => s.value === severity);
    return severityLevel ? severityLevel.color : 'default';
  };

  const getSeverityText = (severity: string) => {
    const severityLevel = severityLevels.find(s => s.value === severity);
    return severityLevel ? severityLevel.label : 'نامشخص';
  };

  const getPriorityColor = (priority: string) => {
    const priorityLevel = priorityLevels.find(p => p.value === priority);
    return priorityLevel ? priorityLevel.color : 'default';
  };

  const getPriorityText = (priority: string) => {
    const priorityLevel = priorityLevels.find(p => p.value === priority);
    return priorityLevel ? priorityLevel.label : 'نامشخص';
  };

  const handleAddDefect = () => {
    setSelectedDefect(null);
    setOpenDialog(true);
  };

  const handleEditDefect = (defect: any) => {
    setSelectedDefect(defect);
    setNewDefect({
      title: defect.title,
      category: defect.category,
      severity: defect.severity,
      priority: defect.priority,
      description: defect.description,
      product: defect.product,
      batch: defect.batch,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedDefect(null);
    setNewDefect({
      title: '',
      category: '',
      severity: 'medium',
      priority: 'medium',
      description: '',
      product: '',
      batch: '',
    });
  };

  const handleSaveDefect = () => {
    // در اینجا نقص ذخیره می‌شود
    handleCloseDialog();
  };

  const totalDefects = mockDefects.length;
  const openDefects = mockDefects.filter(d => d.status === 'open').length;
  const resolvedDefects = mockDefects.filter(d => d.status === 'resolved').length;
  const criticalDefects = mockDefects.filter(d => d.severity === 'critical').length;

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          مدیریت نقص‌ها
        </Typography>
        <Box display="flex" gap={1}>
          <Button variant="outlined" startIcon={<FilterList />}>
            فیلتر
          </Button>
          <Button variant="outlined" startIcon={<Refresh />}>
            به‌روزرسانی
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={handleAddDefect}>
            نقص جدید
          </Button>
        </Box>
      </Box>

      {/* Summary Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="primary" gutterBottom>
              {totalDefects}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کل نقص‌ها
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="error" gutterBottom>
              {openDefects}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              باز
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="success.main" gutterBottom>
              {resolvedDefects}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              حل شده
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="error" gutterBottom>
              {criticalDefects}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              بحرانی
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Alerts */}
      {criticalDefects > 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {criticalDefects} نقص بحرانی وجود دارد که نیاز به بررسی فوری دارد!
        </Alert>
      )}

      {openDefects > 5 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {openDefects} نقص باز وجود دارد که نیاز به رسیدگی دارد.
        </Alert>
      )}

      {/* Defects List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            لیست نقص‌ها
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>شماره</TableCell>
                  <TableCell>عنوان</TableCell>
                  <TableCell>دسته‌بندی</TableCell>
                  <TableCell>شدت</TableCell>
                  <TableCell>اولویت</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>مسئول</TableCell>
                  <TableCell>تاریخ</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mockDefects.map((defect) => (
                  <TableRow key={defect.id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {defect.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {defect.title}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {defect.product} - {defect.batch}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getCategoryText(defect.category)}
                        color={getCategoryColor(defect.category) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getSeverityText(defect.severity)}
                        color={getSeverityColor(defect.severity) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getPriorityText(defect.priority)}
                        color={getPriorityColor(defect.priority) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(defect.status)}
                        color={getStatusColor(defect.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {defect.assignedTo ? (
                        <Typography variant="body2">{defect.assignedTo}</Typography>
                      ) : (
                        <Typography variant="body2" color="textSecondary">
                          تخصیص داده نشده
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{defect.reportedDate}</TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <IconButton size="small" color="primary">
                          <Visibility />
                        </IconButton>
                        <IconButton size="small" color="secondary" onClick={() => handleEditDefect(defect)}>
                          <Edit />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Detailed Defect View */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          جزئیات نقص‌ها
        </Typography>
        {mockDefects.map((defect, index) => (
          <Accordion key={index} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <Box>
                  <Typography variant="h6">{defect.id}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {defect.title} - {defect.reportedBy}
                  </Typography>
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  <Chip
                    label={getStatusText(defect.status)}
                    color={getStatusColor(defect.status) as any}
                    size="small"
                  />
                  <Chip
                    label={getSeverityText(defect.severity)}
                    color={getSeverityColor(defect.severity) as any}
                    size="small"
                  />
                  <Chip
                    label={getPriorityText(defect.priority)}
                    color={getPriorityColor(defect.priority) as any}
                    size="small"
                  />
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  {/* Description */}
                  <Typography variant="subtitle2" gutterBottom>
                    توضیحات:
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                    {defect.description}
                  </Typography>

                  {/* Root Cause and Solution */}
                  {defect.rootCause && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        علت ریشه:
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        {defect.rootCause}
                      </Typography>
                    </Box>
                  )}

                  {defect.solution && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        راه‌حل:
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        {defect.solution}
                      </Typography>
                    </Box>
                  )}

                  {/* Impact and Cost */}
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom>
                        تأثیر:
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {defect.impact}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom>
                        هزینه تخمینی:
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {defect.cost.toLocaleString()} تومان
                      </Typography>
                    </Grid>
                  </Grid>

                  {/* Timeline */}
                  <Typography variant="subtitle2" gutterBottom>
                    تاریخچه:
                  </Typography>
                  <Timeline>
                    {defect.history.map((item, historyIndex) => (
                      <TimelineItem key={historyIndex}>
                        <TimelineOppositeContent>
                          <Typography variant="caption" color="textSecondary">
                            {item.date}
                          </Typography>
                        </TimelineOppositeContent>
                        <TimelineSeparator>
                          <TimelineDot color={getStatusColor(item.status) as any} />
                          {historyIndex < defect.history.length - 1 && <TimelineConnector />}
                        </TimelineSeparator>
                        <TimelineContent>
                          <Typography variant="body2" fontWeight="bold">
                            {item.action}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {item.user}
                          </Typography>
                        </TimelineContent>
                      </TimelineItem>
                    ))}
                  </Timeline>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات تکمیلی
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">گزارش‌دهنده:</Typography>
                        <Typography variant="body2">{defect.reportedBy}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">مسئول:</Typography>
                        <Typography variant="body2">
                          {defect.assignedTo || 'تخصیص داده نشده'}
                        </Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">زمان صرف شده:</Typography>
                        <Typography variant="body2">{defect.timeSpent}</Typography>
                      </Box>
                      {defect.resolvedDate && (
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="body2">تاریخ حل:</Typography>
                          <Typography variant="body2">{defect.resolvedDate}</Typography>
                        </Box>
                      )}
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="subtitle2" gutterBottom>
                      پیوست‌ها:
                    </Typography>
                    <Box display="flex" gap={1} flexWrap="wrap" sx={{ mb: 2 }}>
                      {defect.attachments.map((attachment, attachmentIndex) => (
                        <Chip key={attachmentIndex} label={attachment} size="small" variant="outlined" />
                      ))}
                    </Box>

                    <Box sx={{ mt: 2 }}>
                      <Button variant="outlined" size="small" fullWidth startIcon={<Print />}>
                        چاپ گزارش
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>

      {/* Add/Edit Defect Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedDefect ? 'ویرایش نقص' : 'افزودن نقص جدید'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="عنوان نقص"
                value={newDefect.title}
                onChange={(e) => setNewDefect({ ...newDefect, title: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="محصول"
                value={newDefect.product}
                onChange={(e) => setNewDefect({ ...newDefect, product: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="شماره بچ"
                value={newDefect.batch}
                onChange={(e) => setNewDefect({ ...newDefect, batch: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>دسته‌بندی</InputLabel>
                <Select
                  value={newDefect.category}
                  label="دسته‌بندی"
                  onChange={(e) => setNewDefect({ ...newDefect, category: e.target.value })}
                >
                  {defectCategories.map((category) => (
                    <MenuItem key={category.value} value={category.value}>
                      {category.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>شدت</InputLabel>
                <Select
                  value={newDefect.severity}
                  label="شدت"
                  onChange={(e) => setNewDefect({ ...newDefect, severity: e.target.value })}
                >
                  {severityLevels.map((severity) => (
                    <MenuItem key={severity.value} value={severity.value}>
                      {severity.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>اولویت</InputLabel>
                <Select
                  value={newDefect.priority}
                  label="اولویت"
                  onChange={(e) => setNewDefect({ ...newDefect, priority: e.target.value })}
                >
                  {priorityLevels.map((priority) => (
                    <MenuItem key={priority.value} value={priority.value}>
                      {priority.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="توضیحات"
                multiline
                rows={4}
                value={newDefect.description}
                onChange={(e) => setNewDefect({ ...newDefect, description: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>انصراف</Button>
          <Button onClick={handleSaveDefect} variant="contained">
            {selectedDefect ? 'ویرایش' : 'ثبت'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}; 