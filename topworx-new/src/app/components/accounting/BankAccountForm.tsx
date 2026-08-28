import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Grid,
  FormHelperText,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  AccountBalance as AccountBalanceIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { BankAccount, BankAccountFormData } from '../../../types/accounting';

interface BankAccountFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: BankAccountFormData) => void;
  account?: BankAccount;
  loading?: boolean;
}

const accountTypes = [
  { value: 'checking', label: 'جاری' },
  { value: 'savings', label: 'پس‌انداز' },
  { value: 'credit', label: 'اعتباری' },
];

const currencies = [
  { value: 'IRR', label: 'ریال ایران' },
  { value: 'USD', label: 'دلار آمریکا' },
  { value: 'EUR', label: 'یورو' },
  { value: 'GBP', label: 'پوند انگلیس' },
  { value: 'AED', label: 'درهم امارات' },
  { value: 'SAR', label: 'ریال عربستان' },
];

export const BankAccountForm: React.FC<BankAccountFormProps> = ({
  open,
  onClose,
  onSubmit,
  account,
  loading = false,
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<BankAccountFormData>({
    defaultValues: {
      name: account?.name || '',
      account_number: account?.account_number || '',
      bank_name: account?.bank_name || '',
      branch_name: account?.branch_name || '',
      currency: account?.currency || 'IRR',
      opening_balance: account?.opening_balance || 0,
      account_type: account?.account_type || 'checking',
    },
  });

  React.useEffect(() => {
    if (account) {
      reset({
        name: account.name,
        account_number: account.account_number,
        bank_name: account.bank_name,
        branch_name: account.branch_name || '',
        currency: account.currency,
        opening_balance: account.opening_balance,
        account_type: account.account_type,
      });
    } else {
      reset({
        name: '',
        account_number: '',
        bank_name: '',
        branch_name: '',
        currency: 'IRR',
        opening_balance: 0,
        account_type: 'checking',
      });
    }
  }, [account, reset]);

  const handleFormSubmit = (data: BankAccountFormData) => {
    onSubmit(data);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccountBalanceIcon />
          <Typography variant="h6">
            {account ? 'ویرایش حساب بانکی' : 'افزودن حساب بانکی جدید'}
          </Typography>
        </Box>
      </DialogTitle>
      
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Controller
                name="name"
                control={control}
                rules={{
                  required: 'نام حساب الزامی است',
                  minLength: { value: 3, message: 'نام حساب باید حداقل 3 کاراکتر باشد' },
                  maxLength: { value: 100, message: 'نام حساب نمی‌تواند بیش از 100 کاراکتر باشد' }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="نام حساب"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    placeholder="مثال: حساب جاری شرکت"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="account_number"
                control={control}
                rules={{
                  required: 'شماره حساب الزامی است',
                  minLength: { value: 10, message: 'شماره حساب باید حداقل 10 رقم باشد' },
                  maxLength: { value: 20, message: 'شماره حساب نمی‌تواند بیش از 20 رقم باشد' },
                  pattern: {
                    value: /^[0-9]+$/,
                    message: 'شماره حساب فقط می‌تواند شامل اعداد باشد'
                  }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="شماره حساب"
                    fullWidth
                    error={!!errors.account_number}
                    helperText={errors.account_number?.message}
                    placeholder="مثال: 1234567890"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="bank_name"
                control={control}
                rules={{
                  required: 'نام بانک الزامی است',
                  minLength: { value: 2, message: 'نام بانک باید حداقل 2 کاراکتر باشد' },
                  maxLength: { value: 50, message: 'نام بانک نمی‌تواند بیش از 50 کاراکتر باشد' }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="نام بانک"
                    fullWidth
                    error={!!errors.bank_name}
                    helperText={errors.bank_name?.message}
                    placeholder="مثال: بانک ملی ایران"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="branch_name"
                control={control}
                rules={{
                  maxLength: { value: 50, message: 'نام شعبه نمی‌تواند بیش از 50 کاراکتر باشد' }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="نام شعبه (اختیاری)"
                    fullWidth
                    error={!!errors.branch_name}
                    helperText={errors.branch_name?.message}
                    placeholder="مثال: شعبه مرکزی"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="account_type"
                control={control}
                rules={{ required: 'نوع حساب الزامی است' }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.account_type}>
                    <InputLabel>نوع حساب</InputLabel>
                    <Select {...field} label="نوع حساب">
                      {accountTypes.map((type) => (
                        <MenuItem key={type.value} value={type.value}>
                          {type.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.account_type && (
                      <FormHelperText>{errors.account_type.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="currency"
                control={control}
                rules={{ required: 'ارز الزامی است' }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.currency}>
                    <InputLabel>ارز</InputLabel>
                    <Select {...field} label="ارز">
                      {currencies.map((currency) => (
                        <MenuItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.currency && (
                      <FormHelperText>{errors.currency.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="opening_balance"
                control={control}
                rules={{
                  required: 'موجودی اولیه الزامی است',
                  min: { value: 0, message: 'موجودی اولیه نمی‌تواند منفی باشد' }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="موجودی اولیه"
                    type="number"
                    fullWidth
                    error={!!errors.opening_balance}
                    helperText={errors.opening_balance?.message}
                    inputProps={{ min: 0, step: 0.01 }}
                    placeholder="0"
                  />
                )}
              />
            </Grid>
          </Grid>

          {/* Validation Summary */}
          {Object.keys(errors).length > 0 && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
              <Typography variant="body2" color="error">
                لطفاً خطاهای زیر را برطرف کنید:
              </Typography>
              <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                {Object.values(errors).map((error, index) => (
                  <li key={index}>
                    <Typography variant="body2" color="error">
                      {error?.message}
                    </Typography>
                  </li>
                ))}
              </ul>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            انصراف
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={<SaveIcon />}
            sx={{ minWidth: 100 }}
          >
            {loading ? 'در حال ذخیره...' : account ? 'ویرایش' : 'افزودن'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 