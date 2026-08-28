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
} from '@mui/material';
import { 
  CardGiftcard, 
  Person, 
  AttachMoney, 
  CheckCircle,
  ExpandMore,
  Star,
  EmojiEvents,
  Warning,
} from '@mui/icons-material';

const mockBenefits = [
  {
    id: 1,
    employeeName: 'علی احمدی',
    employeeId: 'EMP001',
    position: 'برنامه‌نویس ارشد',
    department: 'توسعه نرم‌افزار',
    baseSalary: 25000000,
    benefits: [
      { type: 'bonus', amount: 5000000, description: 'پاداش عملکرد عالی', date: '1402/11/01' },
      { type: 'insurance', amount: 2000000, description: 'بیمه تکمیلی', date: '1402/10/01' },
      { type: 'transportation', amount: 800000, description: 'حق حمل و نقل', date: '1402/11/01' },
    ],
    totalBenefits: 7800000,
    performanceRating: 4.5,
    lastReview: '1402/09/15',
  },
  {
    id: 2,
    employeeName: 'فاطمه محمدی',
    employeeId: 'EMP002',
    position: 'طراح UI/UX',
    department: 'طراحی',
    baseSalary: 20000000,
    benefits: [
      { type: 'bonus', amount: 3000000, description: 'پاداش پروژه موفق', date: '1402/11/01' },
      { type: 'insurance', amount: 1500000, description: 'بیمه تکمیلی', date: '1402/10/01' },
      { type: 'transportation', amount: 600000, description: 'حق حمل و نقل', date: '1402/11/01' },
    ],
    totalBenefits: 5100000,
    performanceRating: 4.2,
    lastReview: '1402/09/20',
  },
  {
    id: 3,
    employeeName: 'محمد رضایی',
    employeeId: 'EMP003',
    position: 'مدیر پروژه',
    department: 'مدیریت',
    baseSalary: 35000000,
    benefits: [
      { type: 'bonus', amount: 8000000, description: 'پاداش مدیریت عالی', date: '1402/11/01' },
      { type: 'insurance', amount: 3000000, description: 'بیمه تکمیلی', date: '1402/10/01' },
      { type: 'transportation', amount: 1200000, description: 'حق حمل و نقل', date: '1402/11/01' },
      { type: 'meal', amount: 1000000, description: 'حق غذا', date: '1402/11/01' },
    ],
    totalBenefits: 13200000,
    performanceRating: 4.8,
    lastReview: '1402/09/10',
  },
];

const benefitTypes = [
  { value: 'bonus', label: 'پاداش', color: 'success' },
  { value: 'insurance', label: 'بیمه', color: 'primary' },
  { value: 'transportation', label: 'حمل و نقل', color: 'info' },
  { value: 'meal', label: 'غذا', color: 'warning' },
  { value: 'housing', label: 'مسکن', color: 'secondary' },
  { value: 'education', label: 'آموزش', color: 'default' },
];

const departments = [
  'توسعه نرم‌افزار',
  'طراحی',
  'مدیریت',
  'فروش',
  'پشتیبانی',
  'مالی',
];

export const Benefits: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<any>(null);
  const [newBenefit, setNewBenefit] = useState({
    employeeId: '',
    type: '',
    amount: '',
    description: '',
    date: '',
  });

  const handleAddBenefit = () => {
    setSelectedBenefit(null);
    setOpenDialog(true);
  };

  const handleEditBenefit = (benefit: any) => {
    setSelectedBenefit(benefit);
    setNewBenefit({
      employeeId: benefit.employeeId,
      type: benefit.type,
      amount: benefit.amount.toString(),
      description: benefit.description,
      date: benefit.date,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedBenefit(null);
    setNewBenefit({
      employeeId: '',
      type: '',
      amount: '',
      description: '',
      date: '',
    });
  };

  const handleSaveBenefit = () => {
    // در اینجا مزیت ذخیره می‌شود
    handleCloseDialog();
  };

  const getTypeColor = (type: string) => {
    const benefitType = benefitTypes.find(t => t.value === type);
    return benefitType ? benefitType.color : 'default';
  };

  const getTypeText = (type: string) => {
    const benefitType = benefitTypes.find(t => t.value === type);
    return benefitType ? benefitType.label : 'نامشخص';
  };

  const getPerformanceColor = (rating: number) => {
    if (rating >= 4.5) return 'success';
    if (rating >= 4.0) return 'primary';
    if (rating >= 3.5) return 'warning';
    return 'error';
  };

  const totalEmployees = mockBenefits.length;
  const totalBenefits = mockBenefits.reduce((sum, b) => sum + b.totalBenefits, 0);
  const averageSalary = mockBenefits.reduce((sum, b) => sum + b.baseSalary, 0) / totalEmployees;
  const averageRating = mockBenefits.reduce((sum, b) => sum + b.performanceRating, 0) / totalEmployees;

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <CardGiftcard sx={{ mr: 1 }} />
            مدیریت مزایا و پاداش
          </Typography>
          <Button
            variant="contained"
            startIcon={<CardGiftcard />}
            onClick={handleAddBenefit}
          >
            مزیت جدید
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
                {totalBenefits.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                کل مزایا
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="info.main" gutterBottom>
                {averageSalary.toLocaleString()} تومان
              </Typography>
              <Typography variant="body2" color="textSecondary">
                میانگین حقوق پایه
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {averageRating.toFixed(1)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                میانگین عملکرد
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* لیست مزایای کارکنان */}
        {mockBenefits.map((employee) => (
          <Accordion key={employee.id} sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <Box>
                  <Typography variant="h6">{employee.employeeName}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {employee.position} • {employee.department}
                  </Typography>
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  <Chip
                    label={`${employee.totalBenefits.toLocaleString()} تومان`}
                    color="success"
                    size="small"
                  />
                  <Chip
                    label={`${employee.performanceRating}/5`}
                    color={getPerformanceColor(employee.performanceRating) as any}
                    size="small"
                  />
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  {/* جزئیات مزایا */}
                  <Typography variant="subtitle2" gutterBottom>
                    جزئیات مزایا:
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={1} sx={{ mb: 3 }}>
                    {employee.benefits.map((benefit, index) => (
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
                          <Chip
                            label={getTypeText(benefit.type)}
                            color={getTypeColor(benefit.type) as any}
                            size="small"
                          />
                          <Typography variant="body2">{benefit.description}</Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Typography variant="body2" color="success.main">
                            {benefit.amount.toLocaleString()} تومان
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {benefit.date}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>

                  {/* اطلاعات حقوق */}
                  <Typography variant="subtitle2" gutterBottom>
                    اطلاعات حقوق:
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={1}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2">حقوق پایه:</Typography>
                      <Typography variant="body2">{employee.baseSalary.toLocaleString()} تومان</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2">کل مزایا:</Typography>
                      <Typography variant="body2" color="success.main">
                        {employee.totalBenefits.toLocaleString()} تومان
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2">مجموع:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {(employee.baseSalary + employee.totalBenefits).toLocaleString()} تومان
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات کارمند
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">کد کارمند:</Typography>
                        <Typography variant="body2">{employee.employeeId}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">آخرین ارزیابی:</Typography>
                        <Typography variant="body2">{employee.lastReview}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">امتیاز عملکرد:</Typography>
                        <Typography variant="body2" color={getPerformanceColor(employee.performanceRating) + '.main'}>
                          {employee.performanceRating}/5
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleEditBenefit(employee)}
                      >
                        ویرایش مزایا
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}

        {/* Dialog برای اضافه/ویرایش مزیت */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>
            {selectedBenefit ? 'ویرایش مزیت' : 'افزودن مزیت جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="کد کارمند"
                  value={newBenefit.employeeId}
                  onChange={(e) => setNewBenefit({ ...newBenefit, employeeId: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>نوع مزیت</InputLabel>
                  <Select
                    value={newBenefit.type}
                    label="نوع مزیت"
                    onChange={(e) => setNewBenefit({ ...newBenefit, type: e.target.value })}
                  >
                    {benefitTypes.map((type) => (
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
                  label="مبلغ"
                  type="number"
                  value={newBenefit.amount}
                  onChange={(e) => setNewBenefit({ ...newBenefit, amount: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ"
                  type="date"
                  value={newBenefit.date}
                  onChange={(e) => setNewBenefit({ ...newBenefit, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="توضیحات"
                  multiline
                  rows={3}
                  value={newBenefit.description}
                  onChange={(e) => setNewBenefit({ ...newBenefit, description: e.target.value })}
                  placeholder="توضیحات مزیت..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveBenefit} variant="contained">
              {selectedBenefit ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 