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
  Stepper,
  Step,
  StepLabel,
  StepContent,
} from '@mui/material';
import { 
  PersonAdd, 
  Work, 
  Schedule, 
  CheckCircle,
  Cancel,
  Pending,
  Interview,
  Assignment,
} from '@mui/icons-material';

const mockCandidates = [
  {
    id: 1,
    name: 'علی احمدی',
    position: 'برنامه‌نویس React',
    email: 'ali.ahmadi@example.com',
    phone: '09123456789',
    experience: '3 سال',
    education: 'کارشناسی مهندسی نرم‌افزار',
    status: 'interview',
    appliedDate: '1402/10/15',
    interviewDate: '1402/10/20',
    skills: ['React', 'TypeScript', 'Node.js'],
    rating: 4.2,
    notes: 'تجربه خوب در پروژه‌های مشابه',
  },
  {
    id: 2,
    name: 'فاطمه محمدی',
    position: 'طراح UI/UX',
    email: 'fateme.mohammadi@example.com',
    phone: '09187654321',
    experience: '2 سال',
    education: 'کارشناسی طراحی گرافیک',
    status: 'hired',
    appliedDate: '1402/10/10',
    interviewDate: '1402/10/18',
    skills: ['Figma', 'Adobe XD', 'Photoshop'],
    rating: 4.5,
    notes: 'نمونه کارهای عالی',
  },
  {
    id: 3,
    name: 'محمد رضایی',
    position: 'مدیر پروژه',
    email: 'mohammad.rezaei@example.com',
    phone: '09111111111',
    experience: '5 سال',
    education: 'کارشناسی ارشد مدیریت',
    status: 'rejected',
    appliedDate: '1402/10/12',
    interviewDate: '1402/10/22',
    skills: ['PMP', 'Agile', 'Scrum'],
    rating: 3.8,
    notes: 'تجربه کافی ندارد',
  },
];

const jobPositions = [
  { value: 'react-developer', label: 'برنامه‌نویس React' },
  { value: 'ui-ux-designer', label: 'طراح UI/UX' },
  { value: 'project-manager', label: 'مدیر پروژه' },
  { value: 'devops-engineer', label: 'مهندس DevOps' },
  { value: 'data-scientist', label: 'دانشمند داده' },
  { value: 'sales-manager', label: 'مدیر فروش' },
];

const candidateStatuses = [
  { value: 'applied', label: 'درخواست شده', color: 'info' },
  { value: 'screening', label: 'بررسی اولیه', color: 'warning' },
  { value: 'interview', label: 'مصاحبه', color: 'primary' },
  { value: 'technical', label: 'تست فنی', color: 'secondary' },
  { value: 'final', label: 'مصاحبه نهایی', color: 'info' },
  { value: 'hired', label: 'استخدام شده', color: 'success' },
  { value: 'rejected', label: 'رد شده', color: 'error' },
];

const recruitmentSteps = [
  'درخواست',
  'بررسی اولیه',
  'مصاحبه',
  'تست فنی',
  'مصاحبه نهایی',
  'استخدام',
];

export const Recruitment: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [newCandidate, setNewCandidate] = useState({
    name: '',
    position: '',
    email: '',
    phone: '',
    experience: '',
    education: '',
    skills: '',
    notes: '',
  });

  const handleAddCandidate = () => {
    setSelectedCandidate(null);
    setOpenDialog(true);
  };

  const handleEditCandidate = (candidate: any) => {
    setSelectedCandidate(candidate);
    setNewCandidate({
      name: candidate.name,
      position: candidate.position,
      email: candidate.email,
      phone: candidate.phone,
      experience: candidate.experience,
      education: candidate.education,
      skills: candidate.skills.join(', '),
      notes: candidate.notes,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCandidate(null);
    setNewCandidate({
      name: '',
      position: '',
      email: '',
      phone: '',
      experience: '',
      education: '',
      skills: '',
      notes: '',
    });
  };

  const handleSaveCandidate = () => {
    // در اینجا کاندید ذخیره می‌شود
    handleCloseDialog();
  };

  const getStatusColor = (status: string) => {
    const candidateStatus = candidateStatuses.find(s => s.value === status);
    return candidateStatus ? candidateStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const candidateStatus = candidateStatuses.find(s => s.value === status);
    return candidateStatus ? candidateStatus.label : 'نامشخص';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'hired':
        return <CheckCircle color="success" />;
      case 'rejected':
        return <Cancel color="error" />;
      case 'interview':
        return <Interview color="primary" />;
      default:
        return <Pending color="warning" />;
    }
  };

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'applied':
        return 0;
      case 'screening':
        return 1;
      case 'interview':
        return 2;
      case 'technical':
        return 3;
      case 'final':
        return 4;
      case 'hired':
        return 5;
      default:
        return 0;
    }
  };

  const totalCandidates = mockCandidates.length;
  const hiredCandidates = mockCandidates.filter(c => c.status === 'hired').length;
  const interviewCandidates = mockCandidates.filter(c => c.status === 'interview').length;
  const rejectedCandidates = mockCandidates.filter(c => c.status === 'rejected').length;
  const averageRating = mockCandidates.reduce((sum, c) => sum + c.rating, 0) / totalCandidates;

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <PersonAdd sx={{ mr: 1 }} />
            مدیریت استخدام
          </Typography>
          <Button
            variant="contained"
            startIcon={<PersonAdd />}
            onClick={handleAddCandidate}
          >
            کاندید جدید
          </Button>
        </Box>

        {/* خلاصه آمار */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="primary" gutterBottom>
                {totalCandidates}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل کاندیدها
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {hiredCandidates}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                استخدام شده
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {interviewCandidates}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                در حال مصاحبه
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                {averageRating.toFixed(1)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                میانگین امتیاز
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>نام</TableCell>
                <TableCell>موقعیت</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>امتیاز</TableCell>
                <TableCell>تاریخ درخواست</TableCell>
                <TableCell>مهارت‌ها</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockCandidates.map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {candidate.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {candidate.email}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{candidate.position}</TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      {getStatusIcon(candidate.status)}
                      <Chip
                        label={getStatusText(candidate.status)}
                        color={getStatusColor(candidate.status) as any}
                        size="small"
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="body2">
                        {candidate.rating}/5
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={candidate.rating * 20}
                        sx={{ width: 50 }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell>{candidate.appliedDate}</TableCell>
                  <TableCell>
                    <Box display="flex" gap={0.5} flexWrap="wrap">
                      {candidate.skills.slice(0, 2).map((skill, index) => (
                        <Chip
                          key={index}
                          label={skill}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                      {candidate.skills.length > 2 && (
                        <Chip
                          label={`+${candidate.skills.length - 2}`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEditCandidate(candidate)}
                      >
                        <Assignment />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => handleEditCandidate(candidate)}
                      >
                        <CheckCircle />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* نمایش روند استخدام */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            روند استخدام
          </Typography>
          <Stepper activeStep={2} orientation="horizontal">
            {recruitmentSteps.map((step, index) => (
              <Step key={step}>
                <StepLabel>{step}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Dialog برای اضافه/ویرایش کاندید */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedCandidate ? 'ویرایش کاندید' : 'افزودن کاندید جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="نام و نام خانوادگی"
                  value={newCandidate.name}
                  onChange={(e) => setNewCandidate({ ...newCandidate, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>موقعیت شغلی</InputLabel>
                  <Select
                    value={newCandidate.position}
                    label="موقعیت شغلی"
                    onChange={(e) => setNewCandidate({ ...newCandidate, position: e.target.value })}
                  >
                    {jobPositions.map((position) => (
                      <MenuItem key={position.value} value={position.value}>
                        {position.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ایمیل"
                  type="email"
                  value={newCandidate.email}
                  onChange={(e) => setNewCandidate({ ...newCandidate, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="شماره تماس"
                  value={newCandidate.phone}
                  onChange={(e) => setNewCandidate({ ...newCandidate, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="سابقه کاری"
                  value={newCandidate.experience}
                  onChange={(e) => setNewCandidate({ ...newCandidate, experience: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تحصیلات"
                  value={newCandidate.education}
                  onChange={(e) => setNewCandidate({ ...newCandidate, education: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="مهارت‌ها (با کاما جدا کنید)"
                  value={newCandidate.skills}
                  onChange={(e) => setNewCandidate({ ...newCandidate, skills: e.target.value })}
                  helperText="مثال: React, TypeScript, Node.js"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="یادداشت‌ها"
                  multiline
                  rows={3}
                  value={newCandidate.notes}
                  onChange={(e) => setNewCandidate({ ...newCandidate, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveCandidate} variant="contained">
              {selectedCandidate ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 