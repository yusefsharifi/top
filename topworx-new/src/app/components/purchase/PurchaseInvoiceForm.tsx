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
import { PurchaseInvoice } from '../../../types/procurement';

interface PurchaseInvoiceFormProps {
  open: boolean;
  onClose: () => void;
  invoice: PurchaseInvoice | null;
  onSave: (data: any) => void;
}

const statusOptions = [
  { value: 'در انتظار پرداخت', label: 'در انتظار پرداخت' },
  { value: 'پرداخت شده', label: 'پرداخت شده' },
  { value: 'تأخیر', label: 'تأخیر' }
];

const paymentMethodOptions = [
  { value: 'نقدی', label: 'نقدی' },
  { value: 'چک', label: 'چک' },
  { value: 'کارت اعتباری', label: 'کارت اعتباری' },
  { value: 'انتقال بانکی', label: 'انتقال بانکی' }
];

export const PurchaseInvoiceForm: React.FC<PurchaseInvoiceFormProps> = ({
  open,
  onClose,
  invoice,
  onSave
}) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      invoiceNumber: '',
      supplierName: '',
      dueDate: '',
      totalAmount: '',
      status: 'در انتظار پرداخت',
      paymentMethod: 'نقدی',
      notes: ''
    }
  });

  useEffect(() => {
    if (invoice) {
      reset({
        invoiceNumber: invoice.invoiceNumber,
        supplierName: invoice.supplierName,
        dueDate: invoice.dueDate,
        totalAmount: invoice.totalAmount.toString(),
        status: invoice.status,
        paymentMethod: invoice.paymentMethod,
        notes: invoice.notes || ''
      });
    } else {
      reset({
        invoiceNumber: '',
        supplierName: '',
        dueDate: '',
        totalAmount: '',
        status: 'در انتظار پرداخت',
        paymentMethod: 'نقدی',
        notes: ''
      });
    }
  }, [invoice, reset]);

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
          {invoice ? 'ویرایش فاکتور خرید' : 'افزودن فاکتور خرید جدید'}
        </Typography>
      </DialogTitle>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="invoiceNumber"
                control={control}
                rules={{ required: 'شماره فاکتور الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="شماره فاکتور"
                    fullWidth
                    error={!!errors.invoiceNumber}
                    helperText={errors.invoiceNumber?.message}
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
                name="dueDate"
                control={control}
                rules={{ required: 'تاریخ سررسید الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تاریخ سررسید"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.dueDate}
                    helperText={errors.dueDate?.message}
                  />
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
                                option.value === 'پرداخت شده' ? 'success' :
                                option.value === 'تأخیر' ? 'error' :
                                'warning'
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
                name="paymentMethod"
                control={control}
                rules={{ required: 'روش پرداخت الزامی است' }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.paymentMethod}>
                    <InputLabel>روش پرداخت</InputLabel>
                    <Select {...field} label="روش پرداخت">
                      {paymentMethodOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.paymentMethod && (
                      <FormHelperText>{errors.paymentMethod.message}</FormHelperText>
                    )}
                  </FormControl>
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
            {isSubmitting ? 'در حال ذخیره...' : (invoice ? 'ویرایش' : 'ذخیره')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 