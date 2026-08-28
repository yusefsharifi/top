import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  direction: 'rtl',
  typography: {
    fontFamily: 'IRANSans, Vazir, Roboto, Arial',
    h1: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontWeight: 700,
      fontSize: '2.5rem',
    },
    h2: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontWeight: 700,
      fontSize: '2rem',
    },
    h3: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontWeight: 600,
      fontSize: '1.75rem',
    },
    h4: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h5: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontWeight: 500,
      fontSize: '1.25rem',
    },
    h6: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontWeight: 500,
      fontSize: '1rem',
    },
    body1: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontSize: '1rem',
    },
    body2: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontSize: '0.875rem',
    },
    button: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      textTransform: 'none',
      fontWeight: 500,
    },
    caption: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontSize: '0.75rem',
    },
    overline: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontSize: '0.75rem',
    },
    subtitle1: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontSize: '1rem',
    },
    subtitle2: {
      fontFamily: 'IRANSans, Vazir, Roboto, Arial',
      fontSize: '0.875rem',
    },
  },
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#9c27b0',
      light: '#ba68c8',
      dark: '#7b1fa2',
    },
    background: {
      default: '#F5F6F7',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#223548',
      secondary: '#6A6D70',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '12px 16px',
          fontSize: '0.875rem',
          fontFamily: 'IRANSans, Vazir',
        },
        head: {
          backgroundColor: '#F5F6F7',
          fontWeight: 500,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          color: '#223548',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid #E5E5E5',
        },
      },
    },
  },
});

export default theme; 