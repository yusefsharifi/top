import React from 'react';
import { Box } from '@mui/material';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
  open: boolean;
  toggleDrawer: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, open, toggleDrawer }) => {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Navbar open={open} toggleDrawer={toggleDrawer} />
      <Sidebar open={open} onClose={toggleDrawer} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${open ? 280 : 0}px)` },
          ml: { sm: `${open ? 280 : 0}px` },
          transition: 'margin 225ms cubic-bezier(0.4, 0, 0.6, 1) 0ms',
        }}
      >
        <Box sx={{ mt: 8 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default Layout; 