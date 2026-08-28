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
  Calendar,
} from '@mui/material';
import { 
  AccessTime, 
  Person, 
  Schedule, 
  CheckCircle,
  Cancel,
  Warning,
  Edit,
  Add,
} from '@mui/icons-material';

const mockAttendance = [
  {
    id: 1,
    employeeName: 'علی احمدی',
    employeeId: 'EMP001',
    date: '1402/11/15',
    checkIn: '08:30',
    checkOut: '17:30',
    totalHours: 9,
    status: 'present',
    overtime: 1,
    lateMinutes: 0,
    earlyLeave: 0,
    notes: '',
  },
  {
    id: 2,
    employeeName: 'فاطمه محمدی',
    employeeId: 'EMP002',
    date: '1402/11/15',
    checkIn: '08:45',
    checkOut: '17:15',
    totalHours: 8.5,
    status: 'present',
    overtime: 0,
    lateMinutes: 15,
    earlyLeave: 15,
    notes: 'تأخیر به دلیل ترافیک',
  },
  {
    id: 3,
    employeeName: 'محمد رضایی',
    employeeId: 'EMP003',
    date: '1402/11/15',
    checkIn: '09:00',
    checkOut: '18:00',
    totalHours: 9,
    status: 'present',
    overtime: 1,
    lateMinutes: 30,
    earlyLeave: 0,
    notes: '',
  },
  {
    id: 4,
    employeeName: 'زهرا کریمی',
    employeeId: 'EMP004',
    date: '1402/11/15',
    checkIn: '',
    checkOut: '',
    totalHours: 0,
    status: 'absent',
    overtime: 0,
    lateMinutes: 0,
    earlyLeave: 0,
    notes: 'مرخصی استعلاجی',
  },
];

const attendanceStatuses = [
  { value: 'present', label: 'حاضر', color: 'success' },
  { value: 'absent', label: 'غایب', color: 'error' },
  { value: 'late', label: 'تأخیر', color: 'warning' },
  { value: 'half-day', label: 'نیم روز', color: 'info' },
  { value: 'leave', label: 'مرخصی', color: 'default' },
];

const departments = [
  'توسعه نرم‌افزار',
  'طراحی',
  'مدیریت',
  'فروش',
  'پشتیبانی',
  'مالی',
];

export const Attendance: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [newRecord, setNewRecord] = useState({
    employeeId: '',
    date: '',
    checkIn: '',
    checkOut: '',
    status: '',
    notes: '',
  });

  const handleAddRecord = () => {
    setSelectedRecord(null);
    setOpenDialog(true);
  };

  const handleEditRecord = (record: any) => {
    setSelectedRecord(record);
    setNewRecord({
      employeeId: record.employeeId,
      date: record.date,
      checkIn: record.checkIn,
      checkOut: record.checkOut,
      status: record.status,
      notes: record.notes,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedRecord(null);
    setNewRecord({
      employeeId: '',
      date: '',
      checkIn: '',
      checkOut: '',
      status: '',
      notes: '',
    });
  };

  const handleSaveRecord = () => {
    // در اینجا رکورد حضور ذخیره می‌شود
    handleCloseDialog();
  };

  const getStatusColor = (status: string) => {
    const attendanceStatus = attendanceStatuses.find(s => s.value === status);
    return attendanceStatus ? attendanceStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const attendanceStatus = attendanceStatuses.find(s => s.value === status);
    return attendanceStatus ? attendanceStatus.label : 'نامشخص';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircle color="success" />;
      case 'absent':
        return <Cancel color="error" />;
      case 'late':
        return <Warning color="warning" />;
      case 'half-day':
        return <Schedule color="info" />;
      default:
        return <Person color="action" />;
    }
  };

  const totalEmployees = mockAttendance.length;
  const presentEmployees = mockAttendance.filter(a => a.status === 'present').length;
  const absentEmployees = mockAttendance.filter(a => a.status === 'absent').length;
  const lateEmployees = mockAttendance.filter(a => a.lateMinutes > 0).length;
  const totalOvertime = mockAttendance.reduce((sum, a) => sum + a.overtime, 0);

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" display="flex" alignItems="center">
            <AccessTime sx={{ mr: 1 }} />
            مدیریت حضور و غیاب
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddRecord}
          >
            ثبت حضور جدید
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
                {presentEmployees}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                حاضر
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="error" gutterBottom>
                {absentEmployees}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                غایب
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main" gutterBottom>
                {totalOvertime}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                ساعت اضافه‌کاری
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* هشدار تأخیر */}
        {lateEmployees > 0 && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {lateEmployees} کارمند امروز تأخیر داشته‌اند.
          </Alert>
        )}

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>کارمند</TableCell>
                <TableCell>تاریخ</TableCell>
                <TableCell>ورود</TableCell>
                <TableCell>خروج</TableCell>
                <TableCell>ساعت کاری</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>تأخیر/زودترک</TableCell>
                <TableCell>اضافه‌کاری</TableCell>
                <TableCell>عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockAttendance.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {record.employeeName}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {record.employeeId}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{record.date}</TableCell>
                  <TableCell>
                    {record.checkIn ? (
                      <Typography variant="body2" color="success.main">
                        {record.checkIn}
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="error">
                        -
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {record.checkOut ? (
                      <Typography variant="body2" color="success.main">
                        {record.checkOut}
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="error">
                        -
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {record.totalHours} ساعت
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      {getStatusIcon(record.status)}
                      <Chip
                        label={getStatusText(record.status)}
                        color={getStatusColor(record.status) as any}
                        size="small"
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      {record.lateMinutes > 0 && (
                        <Typography variant="caption" color="warning.main" display="block">
                          تأخیر: {record.lateMinutes} دقیقه
                        </Typography>
                      )}
                      {record.earlyLeave > 0 && (
                        <Typography variant="caption" color="info.main" display="block">
                          زودترک: {record.earlyLeave} دقیقه
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {record.overtime > 0 ? (
                      <Typography variant="body2" color="warning.main">
                        {record.overtime} ساعت
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="textSecondary">
                        -
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleEditRecord(record)}
                    >
                      <Edit />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* تقویم حضور */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            تقویم حضور
          </Typography>
          <Paper sx={{ p: 2 }}>
            <Typography variant="body2" color="textSecondary">
              تقویم تعاملی برای مشاهده حضور کارکنان در روزهای مختلف
            </Typography>
            {/* در اینجا می‌توان تقویم تعاملی اضافه کرد */}
          </Paper>
        </Box>

        {/* Dialog برای اضافه/ویرایش رکورد حضور */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>
            {selectedRecord ? 'ویرایش حضور' : 'ثبت حضور جدید'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="کد کارمند"
                  value={newRecord.employeeId}
                  onChange={(e) => setNewRecord({ ...newRecord, employeeId: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="تاریخ"
                  type="date"
                  value={newRecord.date}
                  onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ساعت ورود"
                  type="time"
                  value={newRecord.checkIn}
                  onChange={(e) => setNewRecord({ ...newRecord, checkIn: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ساعت خروج"
                  type="time"
                  value={newRecord.checkOut}
                  onChange={(e) => setNewRecord({ ...newRecord, checkOut: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>وضعیت</InputLabel>
                  <Select
                    value={newRecord.status}
                    label="وضعیت"
                    onChange={(e) => setNewRecord({ ...newRecord, status: e.target.value })}
                  >
                    {attendanceStatuses.map((status) => (
                      <MenuItem key={status.value} value={status.value}>
                        {status.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="یادداشت"
                  multiline
                  rows={3}
                  value={newRecord.notes}
                  onChange={(e) => setNewRecord({ ...newRecord, notes: e.target.value })}
                  placeholder="توضیحات اضافی..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSaveRecord} variant="contained">
              {selectedRecord ? 'ویرایش' : 'ثبت'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
}; 