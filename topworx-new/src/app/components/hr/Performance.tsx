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
  Slider,
} from '@mui/material';
import { 
  TrendingUp, 
  Person, 
  Assessment, 
  CheckCircle,
  ExpandMore,
  Star,
  EmojiEvents,
  Warning,
} from '@mui/icons-material';

const mockEmployees = [
  {
    id: 1,
    name: 'علی احمدی',
    position: 'برنامه‌نویس ارشد',
    department: 'توسعه نرم‌افزار',
    manager: 'مهندس محمدی',
    overallScore: 4.2,
    lastReview: '1402/09/15',
    nextReview: '1402/12/15',
    status: 'excellent',
    goals: [
      { title: 'توسعه ویژگی‌های جدید', completed: 85, target: 100 },
      { title: 'بهبود عملکرد کد', completed: 90, target: 100 },
      { title: 'مشارکت در تیم', completed: 95, target: 100 },
    ],
    skills: [
      { name: 'React', level: 4.5 },
      { name: 'TypeScript', level: 4.0 },
      { name: 'Node.js', level: 3.8 },
      { name: 'Database Design', level: 4.2 },
    ],
    feedback: 'کارمند بسیار متعهد و با استعداد. عملکرد عالی در پروژه‌های اخیر.',
  },
  {
    id: 2,
    name: 'فاطمه محمدی',
    position: 'طراح UI/UX',
    department: 'طراحی',
    manager: 'خانم رضایی',
    overallScore: 3.8,
    lastReview: '1402/09/20',
    nextReview: '1402/12/20',
    status: 'good',
    goals: [
      { title: 'طراحی رابط کاربری جدید', completed: 70, target: 100 },
      { title: 'بهبود تجربه کاربری', completed: 80, target: 100 },
      { title: 'آموزش همکاران', completed: 60, target: 100 },
    ],
    skills: [
      { name: 'Figma', level: 4.2 },
      { name: 'Adobe XD', level: 3.8 },
      { name: 'Photoshop', level: 4.0 },
      { name: 'User Research', level: 3.5 },
    ],
    feedback: 'طراح خلاق و با استعداد. نیاز به بهبود در مدیریت زمان دارد.',
  },
  {
    id: 3,
    name: 'محمد رضایی',
    position: 'مدیر پروژه',
    department: 'مدیریت',
    manager: 'دکتر احمدی',
    overallScore: 4.5,
    lastReview: '1402/09/10',
    nextReview: '1402/12/10',
    status: 'excellent',
    goals: [
      { title: 'تحویل پروژه‌ها در موعد', completed: 95, target: 100 },
      { title: 'بهبود رضایت تیم', completed: 90, target: 100 },
      { title: 'کاهش هزینه‌ها', completed: 85, target: 100 },
    ],
    skills: [
      { name: 'Project Management', level: 4.8 },
      { name: 'Agile/Scrum', level: 4.5 },
      { name: 'Team Leadership', level: 4.3 },
      { name: 'Risk Management', level: 4.0 },
    ],
    feedback: 'مدیر عالی با مهارت‌های رهبری برجسته. عملکرد استثنایی در مدیریت تیم.',
  },
];

const performanceStatuses = [
  { value: 'excellent', label: 'عالی', color: 'success' },
  { value: 'good', label: 'خوب', color: 'primary' },
  { value: 'average', label: 'متوسط', color: 'warning' },
  { value: 'poor', label: 'ضعیف', color: 'error' },
];

const departments = [
  'توسعه نرم‌افزار',
  'طراحی',
  'مدیریت',
  'فروش',
  'پشتیبانی',
  'مالی',
];

export const Performance: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [newReview, setNewReview] = useState({
    overallScore: 3,
    feedback: '',
    goals: '',
    recommendations: '',
  });

  const handleAddReview = () => {
    setSelectedEmployee(null);
    setOpenDialog(true);
  };

  const handleEditReview = (employee: any) => {
    setSelectedEmployee(employee);
    setNewReview({
      overallScore: employee.overallScore,
      feedback: employee.feedback,
      goals: '',
      recommendations: '',
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedEmployee(null);
    setNewReview({
      overallScore: 3,
      feedback: '',
      goals: '',
      recommendations: '',
    });
  };

  const handleSaveReview = () => {
    // در اینجا ارزیابی ذخیره می‌شود
    handleCloseDialog();
  };

  const getStatusColor = (status: string) => {
    const performanceStatus = performanceStatuses.find(s => s.value === status);
    return performanceStatus ? performanceStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const performanceStatus = performanceStatuses.find(s => s.value === status);
    return performanceStatus ? performanceStatus.label : 'نامشخص';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent':
        return <EmojiEvents color="success" />;
      case 'good':
        return <CheckCircle color="primary" />;
      case 'average':
        return <TrendingUp color="warning" />;
      case 'poor':
        return <Warning color="error" />;
      default:
        return <Person color="action" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4.5) return 'success';
    if (score >= 3.5) return 'primary';
    if (score >= 2.5) return 'warning';
    return 'error';
  };

  const totalEmployees = mockEmployees.length;
  const excellentEmployees = mockEmployees.filter(e => e.status === 'excellent').length;
  const goodEmployees = mockEmployees.filter(e => e.status === 'good').length;
  const averageScore = mockEmployees.reduce((sum, e) => sum + e.overallScore, 0) / totalEmployees;

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <Assessment sx={{ mr: 1 }} />
            ارزیابی عملکرد
          </Typography>
          <Button
            variant="contained"
            startIcon={<Assessment />}
            onClick={handleAddReview}
          >
            ارزیابی جدید
          </Button>
        </Box>

        {/* خلاصه آمار */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                {totalEmployees}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل کارکنان
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {excellentEmployees}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                عملکرد عالی
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                {goodEmployees}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                عملکرد خوب
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {averageScore.toFixed(1)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                میانگین امتیاز
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* لیست ارزیابی‌های عملکرد */}
        {mockEmployees.map((employee) => (
          <Accordion key={employee.id} sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <Box>
                  <Typography variant="h6">{employee.name}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {employee.position} • {employee.department}
                  </Typography>
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  {getStatusIcon(employee.status)}
                  <Chip
                    label={getStatusText(employee.status)}
                    color={getStatusColor(employee.status) as any}
                    size="small"
                  />
                  <Rating value={employee.overallScore} readOnly size="small" />
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  {/* اهداف و پیشرفت */}
                  <Typography variant="subtitle2" gutterBottom>
                    اهداف و پیشرفت:
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={2} sx={{ mb: 3 }}>
                    {employee.goals.map((goal, index) => (
                      <Box key={index}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="body2">{goal.title}</Typography>
                          <Typography variant="body2">
                            {goal.completed}/{goal.target} ({((goal.completed / goal.target) * 100).toFixed(0)}%)
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={(goal.completed / goal.target) * 100}
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                      </Box>
                    ))}
                  </Box>

                  {/* مهارت‌ها */}
                  <Typography variant="subtitle2" gutterBottom>
                    مهارت‌ها:
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1} sx={{ mb: 3 }}>
                    {employee.skills.map((skill, index) => (
                      <Chip
                        key={index}
                        label={`${skill.name}: ${skill.level}/5`}
                        variant="outlined"
                        size="small"
                        color={getScoreColor(skill.level) as any}
                      />
                    ))}
                  </Box>

                  {/* بازخورد */}
                  <Typography variant="subtitle2" gutterBottom>
                    بازخورد:
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {employee.feedback}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات ارزیابی
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">مدیر:</Typography>
                        <Typography variant="body2">{employee.manager}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">آخرین ارزیابی:</Typography>
                        <Typography variant="body2">{employee.lastReview}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">ارزیابی بعدی:</Typography>
                        <Typography variant="body2">{employee.nextReview}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">امتیاز کلی:</Typography>
                        <Typography variant="body2" color={getScoreColor(employee.overallScore) + '.main'}>
                          {employee.overallScore}/5
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleEditReview(employee)}
                      >
                        ویرایش ارزیابی
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}

        {/* Dialog برای اضافه/ویرایش ارزیابی */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedEmployee ? `ارزیابی ${selectedEmployee.name}` : 'ارزیابی جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  امتیاز کلی:
                </Typography>
                <Box display="flex" alignItems="center" gap={2}>
                  <Rating
                    value={newReview.overallScore}
                    onChange={(_, value) => setNewReview({ ...newReview, overallScore: value || 0 })}
                    size="large"
                  />
                  <Typography variant="body2">
                    {newReview.overallScore}/5
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="بازخورد"
                  multiline
                  rows={4}
                  value={newReview.feedback}
                  onChange={(e) => setNewReview({ ...newReview, feedback: e.target.value })}
                  placeholder="نظرات و بازخورد خود را در مورد عملکرد کارمند بنویسید..."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="اهداف آینده"
                  multiline
                  rows={3}
                  value={newReview.goals}
                  onChange={(e) => setNewReview({ ...newReview, goals: e.target.value })}
                  placeholder="اهداف و انتظارات برای دوره بعدی..."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توصیه‌ها"
                  multiline
                  rows={3}
                  value={newReview.recommendations}
                  onChange={(e) => setNewReview({ ...newReview, recommendations: e.target.value })}
                  placeholder="توصیه‌های بهبود و توسعه..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveReview} variant="contained">
              {selectedEmployee ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 