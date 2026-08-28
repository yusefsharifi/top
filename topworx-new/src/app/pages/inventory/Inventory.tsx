import React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { InventoryDashboard } from '../../components/inventory/InventoryDashboard';
import { ProductManagement } from '../../components/inventory/ProductManagement';
import { WarehouseManagement } from '../../components/inventory/WarehouseManagement';
import { StockControl } from '../../components/inventory/StockControl';
import { SupplyChainManagement } from '../../components/inventory/SupplyChainManagement';
import { SupplierManagement } from '../../components/inventory/SupplierManagement';
import { DemandForecasting } from '../../components/inventory/DemandForecasting';
import { InventoryOptimization } from '../../components/inventory/InventoryOptimization';

export const Inventory: React.FC = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        مدیریت انبار و موجودی
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <InventoryDashboard />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <ProductManagement />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <WarehouseManagement />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <StockControl />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <SupplyChainManagement />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <SupplierManagement />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <DemandForecasting />
        </Grid>
        
        <Grid item xs={12}>
          <InventoryOptimization />
        </Grid>
      </Grid>
    </Box>
  );
}; 