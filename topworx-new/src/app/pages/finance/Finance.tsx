import React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { FinanceDashboard } from '../../components/finance/FinanceDashboard';
import { GeneralLedger } from '../../components/finance/GeneralLedger';
import { AccountsReceivable } from '../../components/finance/AccountsReceivable';
import { AccountsPayable } from '../../components/finance/AccountsPayable';
import { CashManagement } from '../../components/finance/CashManagement';
import { Budgeting } from '../../components/finance/Budgeting';
import { AssetManagement } from '../../components/finance/AssetManagement';
import { FinancialReports } from '../../components/finance/FinancialReports';
import { ExpenseManagement } from '../../components/finance/ExpenseManagement';
import { TaxManagement } from '../../components/finance/TaxManagement';

export const Finance: React.FC = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        مدیریت مالی و حسابداری
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <FinanceDashboard />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <GeneralLedger />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <AccountsReceivable />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <AccountsPayable />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <CashManagement />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Budgeting />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <AssetManagement />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <ExpenseManagement />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TaxManagement />
        </Grid>
        
        <Grid item xs={12}>
          <FinancialReports />
        </Grid>
      </Grid>
    </Box>
  );
}; 