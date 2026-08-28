import React from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  Person as PersonIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Language as LanguageIcon,
  Palette as PaletteIcon,
} from '@mui/icons-material';

const settingsItems = [
  {
    id: 1,
    name: 'Profile Settings',
    description: 'Update your personal information',
    icon: <PersonIcon />,
  },
  {
    id: 2,
    name: 'Security',
    description: 'Manage your security preferences',
    icon: <SecurityIcon />,
  },
  {
    id: 3,
    name: 'Notifications',
    description: 'Configure notification settings',
    icon: <NotificationsIcon />,
  },
  {
    id: 4,
    name: 'Language',
    description: 'Change language preferences',
    icon: <LanguageIcon />,
  },
  {
    id: 5,
    name: 'Theme',
    description: 'Customize application appearance',
    icon: <PaletteIcon />,
  },
];

export const Settings: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>
      <Paper>
        <List>
          {settingsItems.map((item, index) => (
            <React.Fragment key={item.id}>
              <ListItem button>
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.name}
                  secondary={item.description}
                />
              </ListItem>
              {index < settingsItems.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </List>
      </Paper>
    </Box>
  );
}; 