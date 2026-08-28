import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Switch,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControlLabel,
} from '@mui/material';
import {
  Business as BusinessIcon,
  Language as LanguageIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Backup as BackupIcon,
  Storage as StorageIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

interface SettingSection {
  title: string;
  icon: React.ReactNode;
  items: {
    title: string;
    description: string;
    type: 'switch' | 'text' | 'button';
    value?: boolean | string;
    action?: () => void;
  }[];
}

const Settings: React.FC = () => {
  const { t } = useTranslation();
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [settings, setSettings] = useState({
    notifications: true,
    language: 'fa',
    companyName: 'شرکت نمونه',
    backupEnabled: true,
    storageLimit: '1000',
  });

  const sections: SettingSection[] = [
    {
      title: t('settings.company'),
      icon: <BusinessIcon />,
      items: [
        {
          title: t('settings.companyName'),
          description: t('settings.companyNameDesc'),
          type: 'text',
          value: settings.companyName,
          action: () => {
            setSelectedSection('company');
            setOpenDialog(true);
          },
        },
        {
          title: t('settings.companyAddress'),
          description: t('settings.companyAddressDesc'),
          type: 'text',
          value: '',
          action: () => {
            setSelectedSection('address');
            setOpenDialog(true);
          },
        },
      ],
    },
    {
      title: t('settings.language'),
      icon: <LanguageIcon />,
      items: [
        {
          title: t('settings.language'),
          description: t('settings.languageDesc'),
          type: 'text',
          value: settings.language,
          action: () => {
            setSelectedSection('language');
            setOpenDialog(true);
          },
        },
      ],
    },
    {
      title: t('settings.notifications'),
      icon: <NotificationsIcon />,
      items: [
        {
          title: t('settings.emailNotifications'),
          description: t('settings.emailNotificationsDesc'),
          type: 'switch',
          value: settings.notifications,
          action: () => {
            setSettings({ ...settings, notifications: !settings.notifications });
          },
        },
        {
          title: t('settings.smsNotifications'),
          description: t('settings.smsNotificationsDesc'),
          type: 'switch',
          value: false,
          action: () => {},
        },
      ],
    },
    {
      title: t('settings.security'),
      icon: <SecurityIcon />,
      items: [
        {
          title: t('settings.twoFactorAuth'),
          description: t('settings.twoFactorAuthDesc'),
          type: 'switch',
          value: false,
          action: () => {},
        },
        {
          title: t('settings.passwordExpiry'),
          description: t('settings.passwordExpiryDesc'),
          type: 'switch',
          value: true,
          action: () => {},
        },
      ],
    },
    {
      title: t('settings.backup'),
      icon: <BackupIcon />,
      items: [
        {
          title: t('settings.autoBackup'),
          description: t('settings.autoBackupDesc'),
          type: 'switch',
          value: settings.backupEnabled,
          action: () => {
            setSettings({ ...settings, backupEnabled: !settings.backupEnabled });
          },
        },
        {
          title: t('settings.backupSchedule'),
          description: t('settings.backupScheduleDesc'),
          type: 'button',
          action: () => {
            setSelectedSection('backup');
            setOpenDialog(true);
          },
        },
      ],
    },
    {
      title: t('settings.storage'),
      icon: <StorageIcon />,
      items: [
        {
          title: t('settings.storageLimit'),
          description: t('settings.storageLimitDesc'),
          type: 'text',
          value: settings.storageLimit,
          action: () => {
            setSelectedSection('storage');
            setOpenDialog(true);
          },
        },
      ],
    },
  ];

  const handleDialogClose = () => {
    setOpenDialog(false);
    setSelectedSection('');
  };

  const renderSettingItem = (item: SettingSection['items'][0]) => {
    switch (item.type) {
      case 'switch':
        return (
          <FormControlLabel
            control={
              <Switch
                checked={item.value as boolean}
                onChange={item.action}
              />
            }
            label={item.title}
          />
        );
      case 'text':
        return (
          <TextField
            fullWidth
            label={item.title}
            value={item.value}
            onClick={item.action}
            InputProps={{
              readOnly: true,
            }}
          />
        );
      case 'button':
        return (
          <Button
            variant="outlined"
            startIcon={<SaveIcon />}
            onClick={item.action}
          >
            {item.title}
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4 }}>
        {t('settings.title')}
      </Typography>

      <Grid container spacing={3}>
        {sections.map((section) => (
          <Grid item xs={12} md={6} key={section.title}>
            <Paper>
              <Box sx={{ p: 2, display: 'flex', alignItems: 'center' }}>
                <Box sx={{ mr: 2, color: 'primary.main' }}>
                  {section.icon}
                </Box>
                <Typography variant="h6">
                  {section.title}
                </Typography>
              </Box>
              <Divider />
              <List>
                {section.items.map((item, index) => (
                  <React.Fragment key={item.title}>
                    <ListItem>
                      <ListItemText
                        primary={item.title}
                        secondary={item.description}
                      />
                      {renderSettingItem(item)}
                    </ListItem>
                    {index < section.items.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Dialog open={openDialog} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {t(`settings.${selectedSection}Title`)}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography color="text.secondary">
              {t(`settings.${selectedSection}Form`)}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>{t('common.cancel')}</Button>
          <Button variant="contained" onClick={handleDialogClose}>
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Settings; 