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
  Chip,
  Divider,
  IconButton,
  Card,
  CardContent
} from '@mui/material';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { QualityInspection, QualityStatus, InspectionType } from '../../../types/quality';

interface QualityInspectionFormProps {
  open: boolean;
  onClose: () => void;
  inspection: QualityInspection | null;
  onSave: (data: any) => void;
}

const inspectionTypeOptions: { value: InspectionType; label: string }[] = [
  { value: 'incoming', label: 'بازرسی ورودی' },
  { value: 'in_process', label: 'بازرسی فرآیند' },
  { value: 'final', label: 'بازرسی نهایی' },
  { value: 'random', label: 'بازرسی تصادفی' },
  { value: 'special', label: 'بازرسی ویژه' }
];

const statusOptions: { value: QualityStatus; label: string }[] = [
  { value: 'pending', label: 'در انتظار' },
  { value: 'in_progress', label: 'در حال انجام' },
  { value: 'passed', label: 'قبول' },
  { value: 'failed', label: 'رد' },
  { value: 'conditional', label: 'مشروط' },
  { value: 'cancelled', label: 'لغو شده' }
];

export const QualityInspectionForm: React.FC<QualityInspectionFormProps> = ({
  open,
  onClose,
  inspection,
  onSave
}) => {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      inspectionNumber: '',
      type: 'incoming' as InspectionType,
      productId: '',
      productName: '',
      batchNumber: '',
      lotNumber: '',
      quantity: '',
      inspectedQuantity: '',
      passedQuantity: '',
      failedQuantity: '',
      status: 'pending' as QualityStatus,
      inspectorId: '',
      inspectorName: '',
      inspectionDate: '',
      nextInspectionDate: '',
      specifications: [{
        parameter: '',
        specification: '',
        unit: '',
        minValue: '',
        maxValue: '',
        targetValue: '',
        actualValue: '',
        isConforming: true,
        remarks: ''
      }],
      notes: ''
    }
  });

  const { fields: specFields, append: appendSpec, remove: removeSpec } = useFieldArray({
    control,
    name: 'specifications'
  });

  const watchedSpecs = watch('specifications');

  useEffect(() => {
    if (inspection) {
      reset({
        inspectionNumber: inspection.inspectionNumber,
        type: inspection.type,
        productId: inspection.productId?.toString() || '',
        productName: inspection.productName || '',
        batchNumber: inspection.batchNumber || '',
        lotNumber: inspection.lotNumber || '',
        quantity: inspection.quantity.toString(),
        inspectedQuantity: inspection.inspectedQuantity.toString(),
        passedQuantity: inspection.passedQuantity.toString(),
        failedQuantity: inspection.failedQuantity.toString(),
        status: inspection.status,
        inspectorId: inspection.inspectorId.toString(),
        inspectorName: inspection.inspectorName,
        inspectionDate: inspection.inspectionDate,
        nextInspectionDate: inspection.nextInspectionDate || '',
        specifications: inspection.specifications.length > 0 ? inspection.specifications.map(spec => ({
          parameter: spec.parameter,
          specification: spec.specification,
          unit: spec.unit,
          minValue: spec.minValue?.toString() || '',
          maxValue: spec.maxValue?.toString() || '',
          targetValue: spec.targetValue?.toString() || '',
          actualValue: spec.actualValue?.toString() || '',
          isConforming: spec.isConforming,
          remarks: spec.remarks || ''
        })) : [{
          parameter: '',
          specification: '',
          unit: '',
          minValue: '',
          maxValue: '',
          targetValue: '',
          actualValue: '',
          isConforming: true,
          remarks: ''
        }],
        notes: inspection.notes || ''
      });
    } else {
      reset({
        inspectionNumber: '',
        type: 'incoming',
        productId: '',
        productName: '',
        batchNumber: '',
        lotNumber: '',
        quantity: '',
        inspectedQuantity: '',
        passedQuantity: '',
        failedQuantity: '',
        status: 'pending',
        inspectorId: '',
        inspectorName: '',
        inspectionDate: '',
        nextInspectionDate: '',
        specifications: [{
          parameter: '',
          specification: '',
          unit: '',
          minValue: '',
          maxValue: '',
          targetValue: '',
          actualValue: '',
          isConforming: true,
          remarks: ''
        }],
        notes: ''
      });
    }
  }, [inspection, reset]);

  const onSubmit = (data: any) => {
    onSave({
      ...data,
      quantity: parseInt(data.quantity),
      inspectedQuantity: parseInt(data.inspectedQuantity),
      passedQuantity: parseInt(data.passedQuantity),
      failedQuantity: parseInt(data.failedQuantity),
      inspectorId: parseInt(data.inspectorId),
      specifications: data.specifications.map((spec: any) => ({
        ...spec,
        minValue: spec.minValue ? parseFloat(spec.minValue) : undefined,
        maxValue: spec.maxValue ? parseFloat(spec.maxValue) : undefined,
        targetValue: spec.targetValue ? parseFloat(spec.targetValue) : undefined,
        actualValue: spec.actualValue ? parseFloat(spec.actualValue) : undefined
      }))
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Typography variant="h6">
          {inspection ? 'ویرایش بازرسی کیفیت' : 'افزودن بازرسی کیفیت جدید'}
        </Typography>
      </DialogTitle>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            {/* اطلاعات اصلی */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 2 }}>اطلاعات اصلی</Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="inspectionNumber"
                control={control}
                rules={{ required: 'شماره بازرسی الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="شماره بازرسی"
                    fullWidth
                    error={!!errors.inspectionNumber}
                    helperText={errors.inspectionNumber?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="type"
                control={control}
                rules={{ required: 'نوع بازرسی الزامی است' }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.type}>
                    <InputLabel>نوع بازرسی</InputLabel>
                    <Select {...field} label="نوع بازرسی">
                      {inspectionTypeOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Chip 
                              label={option.label} 
                              size="small"
                              color={
                                option.value === 'incoming' ? 'primary' :
                                option.value === 'in_process' ? 'info' :
                                option.value === 'final' ? 'success' :
                                option.value === 'random' ? 'warning' :
                                'secondary'
                              }
                            />
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.type && (
                      <FormHelperText>{errors.type.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="productName"
                control={control}
                rules={{ required: 'نام محصول/خدمت الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="محصول/خدمت"
                    fullWidth
                    error={!!errors.productName}
                    helperText={errors.productName?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="batchNumber"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="شماره دسته"
                    fullWidth
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="quantity"
                control={control}
                rules={{ 
                  required: 'تعداد کل الزامی است',
                  pattern: {
                    value: /^\d+$/,
                    message: 'تعداد باید عدد صحیح باشد'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تعداد کل"
                    type="number"
                    fullWidth
                    error={!!errors.quantity}
                    helperText={errors.quantity?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="inspectedQuantity"
                control={control}
                rules={{ 
                  required: 'تعداد بازرسی شده الزامی است',
                  pattern: {
                    value: /^\d+$/,
                    message: 'تعداد باید عدد صحیح باشد'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تعداد بازرسی شده"
                    type="number"
                    fullWidth
                    error={!!errors.inspectedQuantity}
                    helperText={errors.inspectedQuantity?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="passedQuantity"
                control={control}
                rules={{ 
                  required: 'تعداد قبول الزامی است',
                  pattern: {
                    value: /^\d+$/,
                    message: 'تعداد باید عدد صحیح باشد'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تعداد قبول"
                    type="number"
                    fullWidth
                    error={!!errors.passedQuantity}
                    helperText={errors.passedQuantity?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="failedQuantity"
                control={control}
                rules={{ 
                  required: 'تعداد رد الزامی است',
                  pattern: {
                    value: /^\d+$/,
                    message: 'تعداد باید عدد صحیح باشد'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تعداد رد"
                    type="number"
                    fullWidth
                    error={!!errors.failedQuantity}
                    helperText={errors.failedQuantity?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="inspectorName"
                control={control}
                rules={{ required: 'نام بازرس الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="نام بازرس"
                    fullWidth
                    error={!!errors.inspectorName}
                    helperText={errors.inspectorName?.message}
                  />
                )}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name="inspectionDate"
                control={control}
                rules={{ required: 'تاریخ بازرسی الزامی است' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="تاریخ بازرسی"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.inspectionDate}
                    helperText={errors.inspectionDate?.message}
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
                                option.value === 'passed' ? 'success' :
                                option.value === 'failed' ? 'error' :
                                option.value === 'conditional' ? 'warning' :
                                option.value === 'in_progress' ? 'info' :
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

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 2 }}>مشخصات فنی</Typography>
            </Grid>

            {specFields.map((field, index) => (
              <Grid item xs={12} key={field.id}>
                <Card variant="outlined">
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography variant="subtitle1">مشخصه {index + 1}</Typography>
                      <IconButton 
                        onClick={() => removeSpec(index)} 
                        color="error" 
                        size="small"
                        disabled={specFields.length === 1}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name={`specifications.${index}.parameter`}
                          control={control}
                          rules={{ required: 'پارامتر الزامی است' }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="پارامتر"
                              fullWidth
                              error={!!errors.specifications?.[index]?.parameter}
                              helperText={errors.specifications?.[index]?.parameter?.message}
                            />
                          )}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name={`specifications.${index}.specification`}
                          control={control}
                          rules={{ required: 'مشخصه الزامی است' }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="مشخصه"
                              fullWidth
                              error={!!errors.specifications?.[index]?.specification}
                              helperText={errors.specifications?.[index]?.specification?.message}
                            />
                          )}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={3}>
                        <Controller
                          name={`specifications.${index}.unit`}
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="واحد"
                              fullWidth
                            />
                          )}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={3}>
                        <Controller
                          name={`specifications.${index}.minValue`}
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="حداقل"
                              type="number"
                              fullWidth
                            />
                          )}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={3}>
                        <Controller
                          name={`specifications.${index}.maxValue`}
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="حداکثر"
                              type="number"
                              fullWidth
                            />
                          )}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={3}>
                        <Controller
                          name={`specifications.${index}.actualValue`}
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="مقدار واقعی"
                              type="number"
                              fullWidth
                            />
                          )}
                        />
                      </Grid>
                      
                      <Grid item xs={12}>
                        <Controller
                          name={`specifications.${index}.remarks`}
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="توضیحات"
                              multiline
                              rows={2}
                              fullWidth
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            ))}

            <Grid item xs={12}>
              <Button
                startIcon={<AddIcon />}
                onClick={() => appendSpec({
                  parameter: '',
                  specification: '',
                  unit: '',
                  minValue: '',
                  maxValue: '',
                  targetValue: '',
                  actualValue: '',
                  isConforming: true,
                  remarks: ''
                })}
                variant="outlined"
              >
                افزودن مشخصه جدید
              </Button>
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="یادداشت‌ها"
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
            {isSubmitting ? 'در حال ذخیره...' : (inspection ? 'ویرایش' : 'ذخیره')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 