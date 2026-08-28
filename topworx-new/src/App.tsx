// topworx-new/src/App.tsx
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { I18nextProvider } from 'react-i18next';
import { NotificationSnackbarProvider } from './core/notifications/NotificationSnackbarProvider';

// Core
import theme from './theme';
import i18n from './i18n';

// App
import { AppRoutes } from './app/routes/AppRoutes';
import { AuthProvider } from './core/auth/AuthProvider';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
    mutations: { retry: 0 },
  },
});

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
    <I18nextProvider i18n={i18n}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <BrowserRouter>
            <NotificationSnackbarProvider>
              <AuthProvider>
                <AppRoutes />
              </AuthProvider>
            </NotificationSnackbarProvider>
          </BrowserRouter>
        </ThemeProvider>
      </I18nextProvider>
    </QueryClientProvider>
  );
};

export default App; 