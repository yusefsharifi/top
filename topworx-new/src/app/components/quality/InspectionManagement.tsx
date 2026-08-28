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
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Checkbox,
  FormControlLabel,
  Divider,
} from '@mui/material';
import {
  Assessment,
  Add,
  Edit,
  Visibility,
  CheckCircle,
  Error,
  Warning,
  Pending,
  ExpandMore,
  Star,
  BugReport,
  Security,
  Speed,
  FilterList,
  Refresh,
  Print,
  Email,
} from '@mui/icons-material';

const mockInspections = [
  {
    id: 'INS-001',
    product: 'لپ‌تاپ Dell XPS 13',
    batch: 'BATCH-2024-001',
    inspector: 'علی احمدی',
    department: 'کنترل کیفیت',
    status: 'completed',
    result: 'passed',
    score: 95,
    date: '1402/11/15',
    duration: '45 دقیقه',
    priority: 'high',
    defects: [
      { name: 'نقص در بسته‌بندی', severity: 'low', resolved: true },
      { name: 'مشکل در رنگ‌آمیزی', severity: 'medium', resolved: false },
    ],
    notes: 'کیفیت عالی، تمام تست‌ها موفق. نیاز به بهبود جزئی در بسته‌بندی.',
    nextInspection: '1402/12/15',
    standards: ['ISO 9001', 'CE Mark'],
    photos: ['photo1.jpg', 'photo2.jpg'],
    documents: ['report.pdf', 'certificate.pdf'],
  },
  {
    id: 'INS-002',
    product: 'ماوس بی‌سیم Logitech',
    batch: 'BATCH-2024-002',
    inspector: 'فاطمه محمدی',
    department: 'تولید',
    status: 'in_progress',
    result: 'failed',
    score: 65,
    date: '1402/11/14',
    duration: '30 دقیقه',
    priority: 'critical',
    defects: [
      { name: 'مشکل در عملکرد دکمه‌ها', severity: 'high', resolved: false },
      { name: 'نقص در اتصال بی‌سیم', severity: 'critical', resolved: false },
    ],
    notes: 'مشکلات جدی در عملکرد. نیاز به بازبینی کامل فرآیند تولید.',
    nextInspection: '1402/11/20',
    standards: ['ISO 9001'],
    photos: ['photo3.jpg'],
    documents: ['report.pdf'],
  },
  {
    id: 'INS-003',
    product: 'کیف چرمی مردانه',
    batch: 'BATCH-2024-003',
    inspector: 'محمد رضایی',
    department: 'بسته‌بندی',
    status: 'scheduled',
    result: 'pending',
    score: 0,
    date: '1402/11/16',
    duration: '20 دقیقه',
    priority: 'medium',
    defects: [],
    notes: 'بازرسی برنامه‌ریزی شده',
    nextInspection: '1402/11/16',
    standards: ['ISO 9001'],
    photos: [],
    documents: [],
  },
];

const inspectionStatuses = [
  { value: 'scheduled', label: 'برنامه‌ریزی شده', color: 'info' },
  { value: 'in_progress', label: 'در حال انجام', color: 'warning' },
  { value: 'completed', label: 'تکمیل شده', color: 'success' },
  { value: 'cancelled', label: 'لغو شده', color: 'error' },
];

const inspectionResults = [
  { value: 'passed', label: 'تأیید شده', color: 'success' },
  { value: 'failed', label: 'رد شده', color: 'error' },
  { value: 'conditional', label: 'مشروط', color: 'warning' },
  { value: 'pending', label: 'در انتظار', color: 'info' },
];

const priorityLevels = [
  { value: 'low', label: 'کم', color: 'success' },
  { value: 'medium', label: 'متوسط', color: 'warning' },
  { value: 'high', label: 'بالا', color: 'error' },
  { value: 'critical', label: 'بحرانی', color: 'error' },
];

const severityLevels = [
  { value: 'low', label: 'کم', color: 'success' },
  { value: 'medium', label: 'متوسط', color: 'warning' },
  { value: 'high', label: 'بالا', color: 'error' },
  { value: 'critical', label: 'بحرانی', color: 'error' },
];

const inspectionSteps = [
  'بررسی ظاهری',
  'تست عملکرد',
  'کنترل ابعاد',
  'تست ایمنی',
  'بسته‌بندی',
  'مستندسازی',
];

export const InspectionManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<any>(null);
  const [newInspection, setNewInspection] = useState({
    product: '',
    batch: '',
    inspector: '',
    department: '',
    priority: 'medium',
    date: '',
    notes: '',
  });

  const getStatusColor = (status: string) => {
    const inspectionStatus = inspectionStatuses.find(s => s.value === status);
    return inspectionStatus ? inspectionStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const inspectionStatus = inspectionStatuses.find(s => s.value === status);
    return inspectionStatus ? inspectionStatus.label : 'نامشخص';
  };

  const getResultColor = (result: string) => {
    const inspectionResult = inspectionResults.find(r => r.value === result);
    return inspectionResult ? inspectionResult.color : 'default';
  };

  const getResultText = (result: string) => {
    const inspectionResult = inspectionResults.find(r => r.value === result);
    return inspectionResult ? inspectionResult.label : 'نامشخص';
  };

  const getPriorityColor = (priority: string) => {
    const priorityLevel = priorityLevels.find(p => p.value === priority);
    return priorityLevel ? priorityLevel.color : 'default';
  };

  const getPriorityText = (priority: string) => {
    const priorityLevel = priorityLevels.find(p => p.value === priority);
    return priorityLevel ? priorityLevel.label : 'نامشخص';
  };

  const getSeverityColor = (severity: string) => {
    const severityLevel = severityLevels.find(s => s.value === severity);
    return severityLevel ? severityLevel.color : 'default';
  };

  const getSeverityText = (severity: string) => {
    const severityLevel = severityLevels.find(s => s.value === severity);
    return severityLevel ? severityLevel.label : 'نامشخص';
  };

  const getQualityColor = (score: number) => {
    if (score >= 95) return 'success';
    if (score >= 85) return 'primary';
    if (score >= 75) return 'warning';
    return 'error';
  };

  const handleAddInspection = () => {
    setSelectedInspection(null);
    setOpenDialog(true);
  };

  const handleEditInspection = (inspection: any) => {
    setSelectedInspection(inspection);
    setNewInspection({
      product: inspection.product,
      batch: inspection.batch,
      inspector: inspection.inspector,
      department: inspection.department,
      priority: inspection.priority,
      date: inspection.date,
      notes: inspection.notes,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedInspection(null);
    setNewInspection({
      product: '',
      batch: '',
      inspector: '',
      department: '',
      priority: 'medium',
      date: '',
      notes: '',
    });
  };

  const handleSaveInspection = () => {
    // در اینجا بازرسی ذخیره می‌شود
    handleCloseDialog();
  };

  const totalInspections = mockInspections.length;
  const completedInspections = mockInspections.filter(i => i.status === 'completed').length;
  const failedInspections = mockInspections.filter(i => i.result === 'failed').length;
  const pendingInspections = mockInspections.filter(i => i.status === 'scheduled').length;

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          مدیریت بازرسی‌ها
        </Typography>
        <Box display="flex" gap={1}>
          <Button variant="outlined" startIcon={<FilterList />}>
            فیلتر
          </Button>
          <Button variant="outlined" startIcon={<Refresh />}>
            به‌روزرسانی
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={handleAddInspection}>
            بازرسی جدید
          </Button>
        </Box>
      </Box>

      {/* Summary Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="primary" gutterBottom>
              {totalInspections}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کل بازرسی‌ها
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="success.main" gutterBottom>
              {completedInspections}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              تکمیل شده
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="error" gutterBottom>
              {failedInspections}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              ناموفق
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="warning.main" gutterBottom>
              {pendingInspections}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              در انتظار
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Alerts */}
      {failedInspections > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {failedInspections} بازرسی ناموفق وجود دارد که نیاز به بررسی فوری دارد!
        </Alert>
      )}

      {/* Inspections List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            لیست بازرسی‌ها
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>شماره</TableCell>
                  <TableCell>محصول</TableCell>
                  <TableCell>بازرس</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>نتیجه</TableCell>
                  <TableCell align="right">امتیاز</TableCell>
                  <TableCell>اولویت</TableCell>
                  <TableCell>تاریخ</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mockInspections.map((inspection) => (
                  <TableRow key={inspection.id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {inspection.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{inspection.product}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {inspection.batch}
                      </Typography>
                    </TableCell>
                    <TableCell>{inspection.inspector}</TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(inspection.status)}
                        color={getStatusColor(inspection.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getResultText(inspection.result)}
                        color={getResultColor(inspection.result) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      {inspection.score > 0 ? (
                        <Box display="flex" alignItems="center" gap={1}>
                          <Rating value={inspection.score / 20} readOnly size="small" />
                          <Typography variant="body2" color={getQualityColor(inspection.score) + '.main'}>
                            {inspection.score}/100
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="textSecondary">
                          -
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getPriorityText(inspection.priority)}
                        color={getPriorityColor(inspection.priority) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{inspection.date}</TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <IconButton size="small" color="primary">
                          <Visibility />
                        </IconButton>
                        <IconButton size="small" color="secondary" onClick={() => handleEditInspection(inspection)}>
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

      {/* Detailed Inspection View */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          جزئیات بازرسی‌ها
        </Typography>
        {mockInspections.map((inspection, index) => (
          <Accordion key={index} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <Box>
                  <Typography variant="h6">{inspection.id}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {inspection.product} - {inspection.inspector}
                  </Typography>
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  <Chip
                    label={getStatusText(inspection.status)}
                    color={getStatusColor(inspection.status) as any}
                    size="small"
                  />
                  <Chip
                    label={getResultText(inspection.result)}
                    color={getResultColor(inspection.result) as any}
                    size="small"
                  />
                  {inspection.score > 0 && (
                    <Typography variant="body2" color={getQualityColor(inspection.score) + '.main'}>
                      {inspection.score}/100
                    </Typography>
                  )}
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  {/* Inspection Steps */}
                  <Typography variant="subtitle2" gutterBottom>
                    مراحل بازرسی:
                  </Typography>
                  <Stepper activeStep={inspection.status === 'completed' ? 5 : 2} orientation="vertical" sx={{ mb: 3 }}>
                    {inspectionSteps.map((step, stepIndex) => (
                      <Step key={stepIndex}>
                        <StepLabel>{step}</StepLabel>
                        <StepContent>
                          <Typography variant="body2" color="textSecondary">
                            این مرحله {inspection.status === 'completed' ? 'تکمیل شده' : 'در حال انجام'} است.
                          </Typography>
                        </StepContent>
                      </Step>
                    ))}
                  </Stepper>

                  {/* Defects */}
                  {inspection.defects.length > 0 && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        نقص‌های شناسایی شده:
                      </Typography>
                      {inspection.defects.map((defect, defectIndex) => (
                        <Box
                          key={defectIndex}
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
                              {defect.name}
                            </Typography>
                            <Box display="flex" gap={1}>
                              <Chip
                                label={getSeverityText(defect.severity)}
                                color={getSeverityColor(defect.severity) as any}
                                size="small"
                              />
                              <Chip
                                label={defect.resolved ? 'حل شده' : 'حل نشده'}
                                color={defect.resolved ? 'success' : 'error'}
                                size="small"
                              />
                            </Box>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  )}

                  {/* Notes */}
                  <Typography variant="subtitle2" gutterBottom>
                    یادداشت‌ها:
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    {inspection.notes}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات تکمیلی
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">بخش:</Typography>
                        <Typography variant="body2">{inspection.department}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">مدت زمان:</Typography>
                        <Typography variant="body2">{inspection.duration}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">اولویت:</Typography>
                        <Chip
                          label={getPriorityText(inspection.priority)}
                          color={getPriorityColor(inspection.priority) as any}
                          size="small"
                        />
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">بازرسی بعدی:</Typography>
                        <Typography variant="body2">{inspection.nextInspection}</Typography>
                      </Box>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="subtitle2" gutterBottom>
                      استانداردها:
                    </Typography>
                    <Box display="flex" gap={1} flexWrap="wrap" sx={{ mb: 2 }}>
                      {inspection.standards.map((standard, standardIndex) => (
                        <Chip key={standardIndex} label={standard} size="small" variant="outlined" />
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

      {/* Add/Edit Inspection Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedInspection ? 'ویرایش بازرسی' : 'افزودن بازرسی جدید'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="محصول"
                value={newInspection.product}
                onChange={(e) => setNewInspection({ ...newInspection, product: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="شماره بچ"
                value={newInspection.batch}
                onChange={(e) => setNewInspection({ ...newInspection, batch: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="بازرس"
                value={newInspection.inspector}
                onChange={(e) => setNewInspection({ ...newInspection, inspector: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="بخش"
                value={newInspection.department}
                onChange={(e) => setNewInspection({ ...newInspection, department: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>اولویت</InputLabel>
                <Select
                  value={newInspection.priority}
                  label="اولویت"
                  onChange={(e) => setNewInspection({ ...newInspection, priority: e.target.value })}
                >
                  {priorityLevels.map((priority) => (
                    <MenuItem key={priority.value} value={priority.value}>
                      {priority.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="تاریخ"
                type="date"
                value={newInspection.date}
                onChange={(e) => setNewInspection({ ...newInspection, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="یادداشت"
                multiline
                rows={3}
                value={newInspection.notes}
                onChange={(e) => setNewInspection({ ...newInspection, notes: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>انصراف</Button>
          <Button onClick={handleSaveInspection} variant="contained">
            {selectedInspection ? 'ویرایش' : 'ثبت'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}; 