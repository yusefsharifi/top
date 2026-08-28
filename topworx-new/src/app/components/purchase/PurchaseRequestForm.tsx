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
import { PurchaseRequest, PurchaseRequestStatus, PurchaseRequestPriority } from '../../../types/procurement';

interface PurchaseRequestFormProps {
  open: boolean;
  onClose: () => void;
  request: PurchaseRequest | null;
  onSave: (data: any) => void;
}

const statusOptions: { value: PurchaseRequestStatus; label: string }[] = [
  { value: 'در انتظار بررسی', label: 'در انتظار بررسی' },
  { value: 'تأیید شده', label: 'تأیید شده' },
  { value: 'رد شده', label: 'رد شده' },
  { value: 'در حال خرید', label: 'در حال خرید' },
  { value: 'تکمیل شده', label: 'تکمیل شده' }
];

const priorityOptions: { value: PurchaseRequestPriority; label: string }[] = [
  { value: 'کم', label: 'کم' },
  { value: 'متوسط', label: 'متوسط' },
  { value: 'زیاد', label: 'زیاد' },
  { value: 'فوری', label: 'فوری' }
];

export const PurchaseRequestForm: React.FC<PurchaseRequestFormProps> = ({
  open,
  onClose,
  request,
  onSave
}) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      requestNumber: '',
      department: '',
      requestDate: '',
      requiredDate: '',
      priority: 'متوسط' as PurchaseRequestPriority,
      status: 'در انتظار بررسی' as PurchaseRequestStatus,
      description: '',
      estimatedCost: '',
      notes: ''
    }
  });

  useEffect(() => {
    if (request) {
      reset({
        requestNumber: request.requestNumber,
        department: request.department,
        requestDate: request.requestDate,
        requiredDate: request.requiredDate,
        priority: request.priority,
        status: request.status,
        description: request.description,
        estimatedCost: request.estimatedCost.toString(),
        notes: request.notes || ''
      });
    } else {
      reset({
        requestNumber: '',
        department: '',
        requestDate: '',
        requiredDate: '',
        priority: 'متوسط',
        status: 'در انتظار بررسی',
        description: '',
        estimatedCost: '',
        notes: ''
      });
    }
  }, [request, reset]);

  const onSubmit = (data: any) => {
    onSave({
      ...data,
      estimatedCost: parseFloat(data.estimatedCost)
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6">
          {request ? 'ویرایش درخواست خرید' : 'افزودن درخواست خرید جدید'}
        </Typography>
      </DialogTitle>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="requestNumber"
                control={control}
                rules={{ required: 'شماره درخواست الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="شماره درخواست"
                    fullWidth
                    error={!!errors.requestNumber}
                    helperText={errors.requestNumber?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="department"
                control={control}
                rules={{ required: 'دپارتمان الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="دپارتمان"
                    fullWidth
                    error={!!errors.department}
                    helperText={errors.department?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="requestDate"
                control={control}
                rules={{ required: 'تاریخ درخواست الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تاریخ درخواست"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.requestDate}
                    helperText={errors.requestDate?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="requiredDate"
                control={control}
                rules={{ required: 'تاریخ مورد نیاز الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تاریخ مورد نیاز"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.requiredDate}
                    helperText={errors.requiredDate?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="priority"
                control={control}
                rules={{ required: 'اولویت الزامی است' }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.priority}>
                    <InputLabel>اولویت</InputLabel>
                    <Select {...field} label="اولویت">
                      {priorityOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip 
                              label={option.label} 
                              size="small"
                              color={
                                option.value === 'فوری' ? 'error' :
                                option.value === 'زیاد' ? 'warning' :
                                option.value === 'متوسط' ? 'primary' :
                                'default'
                              }
                            />
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.priority && (
                      <FormHelperText>{errors.priority.message}</FormHelperText>
                    )}
                  </FormControl>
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
                                option.value === 'تکمیل شده' ? 'success' :
                                option.value === 'رد شده' ? 'error' :
                                option.value === 'تأیید شده' ? 'primary' :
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
                name="estimatedCost"
                control={control}
                rules={{ 
                  required: 'هزینه تخمینی الزامی است',
                  pattern: {
                    value: /^\d+(\.\d{1,2})?$/,
                    message: 'هزینه باید عدد معتبر باشد'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="هزینه تخمینی (تومان)"
                    fullWidth
                    error={!!errors.estimatedCost}
                    helperText={errors.estimatedCost?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                rules={{ required: 'توضیحات الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="توضیحات"
                    multiline
                    rows={3}
                    fullWidth
                    error={!!errors.description}
                    helperText={errors.description?.message}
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
                    rows={2}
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
            {isSubmitting ? 'در حال ذخیره...' : (request ? 'ویرایش' : 'ذخیره')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 