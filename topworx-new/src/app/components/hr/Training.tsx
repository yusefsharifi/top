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
  Rating,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { 
  School, 
  Person, 
  Schedule, 
  CheckCircle,
  ExpandMore,
  Assignment,
  VideoLibrary,
  Book,
} from '@mui/icons-material';

const mockTrainings = [
  {
    id: 1,
    title: 'آموزش React پیشرفته',
    instructor: 'دکتر احمدی',
    type: 'online',
    duration: '20 ساعت',
    startDate: '1402/11/01',
    endDate: '1402/11/15',
    status: 'active',
    enrolledEmployees: 15,
    maxCapacity: 20,
    rating: 4.5,
    description: 'آموزش مفاهیم پیشرفته React و TypeScript',
    modules: [
      { title: 'مفاهیم پایه React', duration: '4 ساعت', completed: true },
      { title: 'Hooks پیشرفته', duration: '6 ساعت', completed: true },
      { title: 'State Management', duration: '5 ساعت', completed: false },
      { title: 'Testing', duration: '5 ساعت', completed: false },
    ],
  },
  {
    id: 2,
    title: 'مدیریت پروژه Agile',
    instructor: 'مهندس محمدی',
    type: 'workshop',
    duration: '16 ساعت',
    startDate: '1402/11/10',
    endDate: '1402/11/12',
    status: 'completed',
    enrolledEmployees: 12,
    maxCapacity: 15,
    rating: 4.8,
    description: 'کارگاه عملی مدیریت پروژه با روش‌های Agile',
    modules: [
      { title: 'مفاهیم Agile', duration: '4 ساعت', completed: true },
      { title: 'Scrum Framework', duration: '6 ساعت', completed: true },
      { title: 'Sprint Planning', duration: '3 ساعت', completed: true },
      { title: 'Retrospective', duration: '3 ساعت', completed: true },
    ],
  },
  {
    id: 3,
    title: 'مهارت‌های ارتباطی',
    instructor: 'خانم رضایی',
    type: 'seminar',
    duration: '8 ساعت',
    startDate: '1402/12/01',
    endDate: '1402/12/01',
    status: 'upcoming',
    enrolledEmployees: 8,
    maxCapacity: 25,
    rating: 0,
    description: 'بهبود مهارت‌های ارتباطی و ارائه',
    modules: [
      { title: 'اصول ارتباط مؤثر', duration: '3 ساعت', completed: false },
      { title: 'ارائه و سخنرانی', duration: '3 ساعت', completed: false },
      { title: 'مذاکره و حل تعارض', duration: '2 ساعت', completed: false },
    ],
  },
];

const trainingTypes = [
  { value: 'online', label: 'آنلاین', color: 'primary' },
  { value: 'workshop', label: 'کارگاه', color: 'secondary' },
  { value: 'seminar', label: 'سمینار', color: 'info' },
  { value: 'certification', label: 'گواهینامه', color: 'success' },
];

const trainingStatuses = [
  { value: 'upcoming', label: 'آینده', color: 'info' },
  { value: 'active', label: 'فعال', color: 'success' },
  { value: 'completed', label: 'تکمیل شده', color: 'default' },
  { value: 'cancelled', label: 'لغو شده', color: 'error' },
];

export const Training: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<any>(null);
  const [newTraining, setNewTraining] = useState({
    title: '',
    instructor: '',
    type: '',
    duration: '',
    startDate: '',
    endDate: '',
    maxCapacity: '',
    description: '',
  });

  const handleAddTraining = () => {
    setSelectedTraining(null);
    setOpenDialog(true);
  };

  const handleEditTraining = (training: any) => {
    setSelectedTraining(training);
    setNewTraining({
      title: training.title,
      instructor: training.instructor,
      type: training.type,
      duration: training.duration,
      startDate: training.startDate,
      endDate: training.endDate,
      maxCapacity: training.maxCapacity.toString(),
      description: training.description,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedTraining(null);
    setNewTraining({
      title: '',
      instructor: '',
      type: '',
      duration: '',
      startDate: '',
      endDate: '',
      maxCapacity: '',
      description: '',
    });
  };

  const handleSaveTraining = () => {
    // در اینجا آموزش ذخیره می‌شود
    handleCloseDialog();
  };

  const getTypeColor = (type: string) => {
    const trainingType = trainingTypes.find(t => t.value === type);
    return trainingType ? trainingType.color : 'default';
  };

  const getTypeText = (type: string) => {
    const trainingType = trainingTypes.find(t => t.value === type);
    return trainingType ? trainingType.label : 'نامشخص';
  };

  const getStatusColor = (status: string) => {
    const trainingStatus = trainingStatuses.find(s => s.value === status);
    return trainingStatus ? trainingStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const trainingStatus = trainingStatuses.find(s => s.value === status);
    return trainingStatus ? trainingStatus.label : 'نامشخص';
  };

  const getProgressPercentage = (training: any) => {
    const completedModules = training.modules.filter((m: any) => m.completed).length;
    return (completedModules / training.modules.length) * 100;
  };

  const totalTrainings = mockTrainings.length;
  const activeTrainings = mockTrainings.filter(t => t.status === 'active').length;
  const completedTrainings = mockTrainings.filter(t => t.status === 'completed').length;
  const totalEnrolled = mockTrainings.reduce((sum, t) => sum + t.enrolledEmployees, 0);
  const averageRating = mockTrainings
    .filter(t => t.rating > 0)
    .reduce((sum, t) => sum + t.rating, 0) / mockTrainings.filter(t => t.rating > 0).length;

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <School sx={{ mr: 1 }} />
            مدیریت آموزش
          </Typography>
          <Button
            variant="contained"
            startIcon={<School />}
            onClick={handleAddTraining}
          >
            دوره جدید
          </Button>
        </Box>

        {/* خلاصه آمار */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                {totalTrainings}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل دوره‌ها
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {activeTrainings}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                دوره‌های فعال
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                {totalEnrolled}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                شرکت‌کنندگان
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {averageRating.toFixed(1)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                میانگین امتیاز
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* لیست دوره‌های آموزشی */}
        {mockTrainings.map((training) => (
          <Accordion key={training.id} sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <Box>
                  <Typography variant="h6">{training.title}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {training.instructor} • {training.duration}
                  </Typography>
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  <Chip
                    label={getTypeText(training.type)}
                    color={getTypeColor(training.type) as any}
                    size="small"
                  />
                  <Chip
                    label={getStatusText(training.status)}
                    color={getStatusColor(training.status) as any}
                    size="small"
                  />
                  {training.rating > 0 && (
                    <Rating value={training.rating} readOnly size="small" />
                  )}
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  <Typography variant="body2" paragraph>
                    {training.description}
                  </Typography>
                  
                  {/* پیشرفت دوره */}
                  <Box sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body2">پیشرفت دوره</Typography>
                      <Typography variant="body2">
                        {getProgressPercentage(training).toFixed(0)}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={getProgressPercentage(training)}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>

                  {/* ماژول‌های دوره */}
                  <Typography variant="subtitle2" gutterBottom>
                    ماژول‌های دوره:
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={1}>
                    {training.modules.map((module: any, index: number) => (
                      <Box
                        key={index}
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        p={1}
                        bgcolor="grey.50"
                        borderRadius={1}
                      >
                        <Box display="flex" alignItems="center" gap={1}>
                          {module.completed ? (
                            <CheckCircle color="success" fontSize="small" />
                          ) : (
                            <Assignment color="action" fontSize="small" />
                          )}
                          <Typography variant="body2">{module.title}</Typography>
                        </Box>
                        <Typography variant="caption" color="textSecondary">
                          {module.duration}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات دوره
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">شروع:</Typography>
                        <Typography variant="body2">{training.startDate}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">پایان:</Typography>
                        <Typography variant="body2">{training.endDate}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">ظرفیت:</Typography>
                        <Typography variant="body2">
                          {training.enrolledEmployees}/{training.maxCapacity}
                        </Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">نوع:</Typography>
                        <Typography variant="body2">{getTypeText(training.type)}</Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleEditTraining(training)}
                      >
                        ویرایش دوره
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}

        {/* Dialog برای اضافه/ویرایش دوره */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedTraining ? 'ویرایش دوره' : 'افزودن دوره جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="عنوان دوره"
                  value={newTraining.title}
                  onChange={(e) => setNewTraining({ ...newTraining, title: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="مدرس"
                  value={newTraining.instructor}
                  onChange={(e) => setNewTraining({ ...newTraining, instructor: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نوع دوره</InputLabel>
                  <Select
                    value={newTraining.type}
                    label="نوع دوره"
                    onChange={(e) => setNewTraining({ ...newTraining, type: e.target.value })}
                  >
                    {trainingTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="مدت زمان"
                  value={newTraining.duration}
                  onChange={(e) => setNewTraining({ ...newTraining, duration: e.target.value })}
                  helperText="مثال: 20 ساعت"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ شروع"
                  value={newTraining.startDate}
                  onChange={(e) => setNewTraining({ ...newTraining, startDate: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ پایان"
                  value={newTraining.endDate}
                  onChange={(e) => setNewTraining({ ...newTraining, endDate: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ظرفیت حداکثر"
                  type="number"
                  value={newTraining.maxCapacity}
                  onChange={(e) => setNewTraining({ ...newTraining, maxCapacity: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توضیحات دوره"
                  multiline
                  rows={3}
                  value={newTraining.description}
                  onChange={(e) => setNewTraining({ ...newTraining, description: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveTraining} variant="contained">
              {selectedTraining ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 