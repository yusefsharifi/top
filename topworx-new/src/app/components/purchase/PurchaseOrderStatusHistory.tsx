import React, { useState } from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  List, 
  ListItem, 
  ListItemText, 
  Chip, 
  IconButton, 
  Typography, 
  Snackbar, 
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box
} from '@mui/material';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshIcon from '@mui/icons-material/Refresh';
import PrintIcon from '@mui/icons-material/Print';
import { PurchaseOrder, PurchaseOrderStatus } from '../../../types/procurement';
import { useOrderStatusHistory } from '../../../api/procurement';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface PurchaseOrderStatusHistoryProps {
  open: boolean;
  onClose: () => void;
  order: PurchaseOrder | null;
}

export const PurchaseOrderStatusHistory: React.FC<PurchaseOrderStatusHistoryProps> = ({ open, onClose, order }) => {
  if (!order) return null;
  
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [snackbar, setSnackbar] = React.useState<{ open: boolean; message: string; severity: 'error' | 'success' }>({ 
    open: false, 
    message: '', 
    severity: 'success' 
  });
  
  const { data: statusHistory = [], error, refetch } = useOrderStatusHistory(order.id!);
  
  React.useEffect(() => {
    if (error) setSnackbar({ open: true, message: 'خطا در دریافت تاریخچه وضعیت', severity: 'error' });
  }, [error]);
  
  const filteredHistory = statusFilter ? statusHistory.filter(s => s.status === statusFilter) : statusHistory;
  
  const handlePrint = () => {
    const doc = new jsPDF();
    autoTable(doc, {
      head: [['وضعیت', 'توسط', 'تاریخ', 'یادداشت']],
      body: filteredHistory.map(s => [
        s.status, 
        s.changedByName, 
        new Date(s.changedAt).toLocaleString(), 
        s.notes || ''
      ]),
    });
    doc.save('order_status_history.pdf');
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">تاریخچه وضعیت سفارش</Typography>
            <Box>
              <IconButton size="small" onClick={() => refetch()}>
                <RefreshIcon />
              </IconButton>
              <IconButton size="small" onClick={handlePrint} sx={{ ml: 1 }}>
                <PrintIcon />
              </IconButton>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2" align="center" sx={{ mb: 1 }}>
            تعداد تغییر وضعیت: {statusHistory.length}
          </Typography>
          {statusHistory.length > 0 && (
            <Typography variant="subtitle2" align="center" color="primary" sx={{ mb: 2 }}>
              آخرین وضعیت: {statusHistory[statusHistory.length - 1].status}
            </Typography>
          )}
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>فیلتر وضعیت</InputLabel>
            <Select
              value={statusFilter}
              label="فیلتر وضعیت"
              onChange={e => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">همه وضعیت‌ها</MenuItem>
              {[...new Set(statusHistory.map(s => s.status))].map(status => (
                <MenuItem key={status} value={status}>{status}</MenuItem>
              ))}
            </Select>
          </FormControl>
          
          {filteredHistory.length === 0 ? (
            <Typography align="center">هیچ سابقه‌ای یافت نشد.</Typography>
          ) : (
            <Timeline position="right">
              {filteredHistory.map((status, idx) => (
                <TimelineItem key={idx}>
                  <TimelineSeparator>
                    <TimelineDot color={
                      status.status === 'دریافت شده' ? 'success' :
                      status.status === 'لغو شده' ? 'error' :
                      status.status === 'ارسال شده' ? 'primary' :
                      'grey'
                    }>
                      {status.status === 'دریافت شده' ? <CheckCircleIcon /> :
                       status.status === 'لغو شده' ? <CancelIcon /> :
                       <HourglassEmptyIcon />}
                    </TimelineDot>
                    {idx < filteredHistory.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography fontWeight="bold">{status.status}</Typography>
                    <Typography variant="body2">توسط {status.changedByName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(status.changedAt).toLocaleString()}
                    </Typography>
                    {status.notes && (
                      <Typography variant="caption" color="info.main" display="block">
                        {status.notes}
                      </Typography>
                    )}
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          )}
        </DialogContent>
      </Dialog>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </>
  );
}; 