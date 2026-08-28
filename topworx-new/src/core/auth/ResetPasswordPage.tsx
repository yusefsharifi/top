// topworx-new/src/app/pages/auth/ResetPasswordPage.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Alert,
  Link,
  CircularProgress,
  InputAdornment,
  IconButton,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { authService } from '../../../core/auth/authService';

type PageState = 'idle' | 'loading' | 'success' | 'error' | 'invalid-token';

interface FormData {
  newPassword: string;
  confirmPassword: string;
}

interface FormErrors {
  newPassword?: string;
  confirmPassword?: string;
}

export const ResetPasswordPage: React.FC = () => {
  const navigate       = useNavigate();
  const [searchParams] = useSearchParams();
  const token          = searchParams.get('token');

  const [formData, setFormData]       = useState<FormData>({ newPassword: '', confirmPassword: '' });
  const [formErrors, setFormErrors]   = useState<FormErrors>({});
  const [pageState, setPageState]     = useState<PageState>('idle');
  const [errorMsg, setErrorMsg]       = useState('');
  const [showPassword, setShowPassword]     = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  // ─── توکن validation اولیه ──────────────────────────────────
  useEffect(() => {
    if (!token) {
      setPageState('invalid-token');
    }
  }, [token]);

  // ─── validation فرم ─────────────────────────────────────────
  const validate = (): boolean => {
    const errors: FormErrors = {};

    if (formData.newPassword.length < 8) {
      errors.newPassword = 'رمز عبور باید حداقل ۸ کاراکتر باشد';
    }
    if (formData.newPassword !== formData.confirmPassword) {
      errors.confirmPassword = 'رمزهای عبور مطابقت ندارند';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ─── submit ──────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate() || !token) return;

    setPageState('loading');
    setErrorMsg('');

    try {
      await authService.resetPassword({
        token,
        new_password: formData.newPassword,
      });
      setPageState('success');

      // بعد از ۳ ثانیه به login هدایت کن
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        'خطا در تغییر رمز عبور. لینک ممکن است منقضی شده باشد.';
      setErrorMsg(msg);
      setPageState('error');
    }
  };

  const handleChange = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    // پاک کردن خطای field هنگام تایپ
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // ─── توکن نامعتبر ───────────────────────────────────────────
  if (pageState === 'invalid-token') {
    return (
      <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper
          elevation={3}
          sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: 400, gap: 2 }}
        >
          <Typography variant="h5" component="h1">
            لینک نامعتبر ❌
          </Typography>
          <Alert severity="error" sx={{ width: '100%' }}>
            لینک بازیابی رمز عبور نامعتبر یا منقضی شده است. لطفاً مجدداً درخواست ارسال لینک بدهید.
          </Alert>
          <Link component={RouterLink} to="/forgot-password" variant="body2">
            درخواست لینک جدید
          </Link>
        </Paper>
      </Box>
    );
  }

  // ─── موفقیت ──────────────────────────────────────────────────
  if (pageState === 'success') {
    return (
      <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper
          elevation={3}
          sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: 400, gap: 2 }}
        >
          <Typography variant="h5" component="h1">
            رمز عبور تغییر کرد ✅
          </Typography>
          <Alert severity="success" sx={{ width: '100%' }}>
            رمز عبور شما با موفقیت تغییر کرد. در حال انتقال به صفحه ورود...
          </Alert>
          <CircularProgress size={24} />
          <Link component={RouterLink} to="/login" variant="body2">
            ورود همین الان
          </Link>
        </Paper>
      </Box>
    );
  }

  // ─── فرم اصلی ────────────────────────────────────────────────
  return (
    <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Paper
        elevation={3}
        sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: 400, gap: 1 }}
      >
        <Typography component="h1" variant="h5" gutterBottom>
          تعیین رمز عبور جدید
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 1 }}>
          رمز عبور جدید خود را وارد کنید.
        </Typography>

        {pageState === 'error' && (
          <Alert severity="error" sx={{ width: '100%' }}>
            {errorMsg}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%', mt: 1 }} noValidate>
          {/* رمز عبور جدید */}
          <TextField
            margin="normal"
            required
            fullWidth
            id="newPassword"
            label="رمز عبور جدید"
            type={showPassword ? 'text' : 'password'}
            autoFocus
            value={formData.newPassword}
            onChange={handleChange('newPassword')}
            error={!!formErrors.newPassword}
            helperText={formErrors.newPassword}
            disabled={pageState === 'loading'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((s) => !s)}
                    edge="end"
                    aria-label="toggle password visibility"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* تکرار رمز عبور */}
          <TextField
            margin="normal"
            required
            fullWidth
            id="confirmPassword"
            label="تکرار رمز عبور"
            type={showConfirmPwd ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={handleChange('confirmPassword')}
            error={!!formErrors.confirmPassword}
            helperText={formErrors.confirmPassword}
            disabled={pageState === 'loading'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirmPwd((s) => !s)}
                    edge="end"
                    aria-label="toggle confirm password visibility"
                  >
                    {showConfirmPwd ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={pageState === 'loading'}
            startIcon={
              pageState === 'loading' ? (
                <CircularProgress size={18} color="inherit" />
              ) : null
            }
          >
            {pageState === 'loading' ? 'در حال ذخیره...' : 'تغییر رمز عبور'}
          </Button>

          <Box sx={{ textAlign: 'center' }}>
            <Link component={RouterLink} to="/login" variant="body2">
              بازگشت به صفحه ورود
            </Link>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default ResetPasswordPage;
