import React, { useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Box,
  Typography,
  Chip
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { PurchaseOrder, PurchaseOrderStatus } from '../../../types/procurement';

interface PurchaseOrderFormProps {
  open: boolean;
  onClose: () => void;
  order: PurchaseOrder | null;
  onSave: (data: any) => void;
}

const statusOptions: { value: PurchaseOrderStatus; label: string }[] = [
  { value: 'در انتظار تأیید', label: 'در انتظار تأیید' },
  { value: 'تأیید شده', label: 'تأیید شده' },
  { value: 'ارسال شده', label: 'ارسال شده' },
  { value: 'دریافت شده', label: 'دریافت شده' },
  { value: 'لغو شده', label: 'لغو شده' }
];

export const PurchaseOrderForm: React.FC<PurchaseOrderFormProps> = ({
  open,
  onClose,
  order,
  onSave
}) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      orderNumber: '',
      supplierName: '',
      orderDate: '',
      expectedDeliveryDate: '',
      status: 'در انتظار تأیید' as PurchaseOrderStatus,
      totalAmount: '',
      notes: ''
    }
  });

  useEffect(() => {
    if (order) {
      reset({
        orderNumber: order.orderNumber,
        supplierName: order.supplierName,
        orderDate: order.orderDate,
        expectedDeliveryDate: order.expectedDeliveryDate,
        status: order.status,
        totalAmount: order.totalAmount.toString(),
        notes: order.notes || ''
      });
    } else {
      reset({
        orderNumber: '',
        supplierName: '',
        orderDate: '',
        expectedDeliveryDate: '',
        status: 'در انتظار تأیید',
        totalAmount: '',
        notes: ''
      });
    }
  }, [order, reset]);

  const onSubmit = (data: any) => {
    onSave({
      ...data,
      totalAmount: parseFloat(data.totalAmount)
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6">
          {order ? 'ویرایش سفارش خرید' : 'افزودن سفارش خرید جدید'}
        </Typography>
      </DialogTitle>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="orderNumber"
                control={control}
                rules={{ required: 'شماره سفارش الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="شماره سفارش"
                    fullWidth
                    error={!!errors.orderNumber}
                    helperText={errors.orderNumber?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="supplierName"
                control={control}
                rules={{ required: 'نام تأمین‌کننده الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="نام تأمین‌کننده"
                    fullWidth
                    error={!!errors.supplierName}
                    helperText={errors.supplierName?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="orderDate"
                control={control}
                rules={{ required: 'تاریخ سفارش الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تاریخ سفارش"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.orderDate}
                    helperText={errors.orderDate?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="expectedDeliveryDate"
                control={control}
                rules={{ required: 'تاریخ تحویل مورد انتظار الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تاریخ تحویل مورد انتظار"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.expectedDeliveryDate}
                    helperText={errors.expectedDeliveryDate?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="status"
                control={control}
                rules={{ required: 'وضعیت الزامی است' }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.status}>
                    <InputLabel>وضعیت</InputLabel>
                    <Select {...field} label="وضعیت">
                      {statusOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip 
                              label={option.label} 
                              size="small"
                              color={
                                option.value === 'دریافت شده' ? 'success' :
                                option.value === 'لغو شده' ? 'error' :
                                option.value === 'ارسال شده' ? 'primary' :
                                'default'
                              }
                            />
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.status && (
                      <FormHelperText>{errors.status.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="totalAmount"
                control={control}
                rules={{ 
                  required: 'مبلغ کل الزامی است',
                  pattern: {
                    value: /^\d+(\.\d{1,2})?$/,
                    message: 'مبلغ باید عدد معتبر باشد'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="مبلغ کل (تومان)"
                    fullWidth
                    error={!!errors.totalAmount}
                    helperText={errors.totalAmount?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="یادداشت"
                    multiline
                    rows={3}
                    fullWidth
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={onClose} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'در حال ذخیره...' : (order ? 'ویرایش' : 'ذخیره')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 