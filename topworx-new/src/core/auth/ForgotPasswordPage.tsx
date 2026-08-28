// topworx-new/src/app/pages/auth/ForgotPasswordPage.tsx

import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Alert,
  Link,
  CircularProgress,
} from '@mui/material';
import { authService } from '../../../core/auth/authService';

type PageState = 'idle' | 'loading' | 'success' | 'error';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail]       = useState('');
  const [pageState, setPageState] = useState<PageState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) return;

    setPageState('loading');
    setErrorMsg('');

    try {
      await authService.forgotPassword({ email: email.trim() });
      setPageState('success');
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        'خطا در ارسال ایمیل. لطفاً دوباره تلاش کنید.';
      setErrorMsg(msg);
      setPageState('error');
    }
  };

  // ─── حالت موفقیت ─────────────────────────────────────────────
  if (pageState === 'success') {
    return (
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
            maxWidth: 400,
            gap: 2,
          }}
        >
          <Typography variant="h5" component="h1" gutterBottom>
            ایمیل ارسال شد ✅
          </Typography>

          <Alert severity="success" sx={{ width: '100%' }}>
            لینک بازیابی رمز عبور به <strong>{email}</strong> ارسال شد.
            لطفاً صندوق ورودی خود را بررسی کنید.
          </Alert>

          <Typography variant="body2" color="text.secondary" textAlign="center">
            ایمیل دریافت نکردید؟{' '}
            <Link
              component="button"
              variant="body2"
              onClick={() => setPageState('idle')}
            >
              دوباره ارسال کنید
            </Link>
          </Typography>

          <Link component={RouterLink} to="/login" variant="body2">
            بازگشت به صفحه ورود
          </Link>
        </Paper>
      </Box>
    );
  }

  // ─── فرم اصلی ────────────────────────────────────────────────
  return (
    <Box
      sx={{
        marginTop: 8,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
          maxWidth: 400,
          gap: 1,
        }}
      >
        <Typography component="h1" variant="h5" gutterBottom>
          فراموشی رمز عبور
        </Typography>

        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 1 }}>
          ایمیل حساب خود را وارد کنید. لینک بازیابی رمز برای شما ارسال می‌شود.
        </Typography>

        {pageState === 'error' && (
          <Alert severity="error" sx={{ width: '100%' }}>
            {errorMsg}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ width: '100%', mt: 1 }}
          noValidate
        >
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="آدرس ایمیل"
            name="email"
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={pageState === 'loading'}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={pageState === 'loading' || !email.trim()}
            startIcon={
              pageState === 'loading' ? (
                <CircularProgress size={18} color="inherit" />
              ) : null
            }
          >
            {pageState === 'loading' ? 'در حال ارسال...' : 'ارسال لینک بازیابی'}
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

export default ForgotPasswordPage;
