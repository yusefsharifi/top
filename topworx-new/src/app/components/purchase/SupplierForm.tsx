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
import { Supplier, SupplierStatus } from '../../../types/procurement';

interface SupplierFormProps {
  open: boolean;
  onClose: () => void;
  supplier: Supplier | null;
  onSave: (data: any) => void;
}

const statusOptions: { value: SupplierStatus; label: string }[] = [
  { value: 'فعال', label: 'فعال' },
  { value: 'غیرفعال', label: 'غیرفعال' },
  { value: 'معلق', label: 'معلق' }
];

export const SupplierForm: React.FC<SupplierFormProps> = ({
  open,
  onClose,
  supplier,
  onSave
}) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      code: '',
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      status: 'فعال' as SupplierStatus,
      rating: 5,
      notes: ''
    }
  });

  useEffect(() => {
    if (supplier) {
      reset({
        code: supplier.code,
        name: supplier.name,
        contactPerson: supplier.contactPerson,
        phone: supplier.phone,
        email: supplier.email,
        address: supplier.address,
        status: supplier.status,
        rating: supplier.rating,
        notes: supplier.notes || ''
      });
    } else {
      reset({
        code: '',
        name: '',
        contactPerson: '',
        phone: '',
        email: '',
        address: '',
        status: 'فعال',
        rating: 5,
        notes: ''
      });
    }
  }, [supplier, reset]);

  const onSubmit = (data: any) => {
    onSave({
      ...data,
      rating: parseInt(data.rating)
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6">
          {supplier ? 'ویرایش تأمین‌کننده' : 'افزودن تأمین‌کننده جدید'}
        </Typography>
      </DialogTitle>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="code"
                control={control}
                rules={{ required: 'کد تأمین‌کننده الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="کد تأمین‌کننده"
                    fullWidth
                    error={!!errors.code}
                    helperText={errors.code?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="name"
                control={control}
                rules={{ required: 'نام تأمین‌کننده الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="نام تأمین‌کننده"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="contactPerson"
                control={control}
                rules={{ required: 'شخص تماس الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="شخص تماس"
                    fullWidth
                    error={!!errors.contactPerson}
                    helperText={errors.contactPerson?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="phone"
                control={control}
                rules={{ 
                  required: 'شماره تلفن الزامی است',
                  pattern: {
                    value: /^[\d\-\+\(\)\s]+$/,
                    message: 'شماره تلفن معتبر نیست'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="شماره تلفن"
                    fullWidth
                    error={!!errors.phone}
                    helperText={errors.phone?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="email"
                control={control}
                rules={{ 
                  required: 'ایمیل الزامی است',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'ایمیل معتبر نیست'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="ایمیل"
                    type="email"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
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
                                option.value === 'فعال' ? 'success' :
                                option.value === 'غیرفعال' ? 'error' :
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
                name="rating"
                control={control}
                rules={{ 
                  required: 'امتیاز الزامی است',
                  min: { value: 1, message: 'امتیاز باید بین 1 تا 5 باشد' },
                  max: { value: 5, message: 'امتیاز باید بین 1 تا 5 باشد' }
                }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.rating}>
                    <InputLabel>امتیاز</InputLabel>
                    <Select {...field} label="امتیاز">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <MenuItem key={rating} value={rating}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip 
                              label={`${rating} ستاره`} 
                              size="small"
                              color={
                                rating >= 4 ? 'success' :
                                rating >= 3 ? 'primary' :
                                rating >= 2 ? 'warning' :
                                'error'
                              }
                            />
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.rating && (
                      <FormHelperText>{errors.rating.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Controller
                name="address"
                control={control}
                rules={{ required: 'آدرس الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="آدرس"
                    multiline
                    rows={2}
                    fullWidth
                    error={!!errors.address}
                    helperText={errors.address?.message}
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
            {isSubmitting ? 'در حال ذخیره...' : (supplier ? 'ویرایش' : 'ذخیره')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 