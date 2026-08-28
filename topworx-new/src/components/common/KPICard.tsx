// src/components/common/KPICard.tsx
// ============================================================================
// KPI Card Component
// ============================================================================

import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { KPIData } from '../../types';
import { formatIRR } from '../../utils/formatters';

const healthColors: Record<KPIData['health'], string> = {
  good: '#4caf50',
  warning: '#ff9800',
  critical: '#f44336',
  neutral: '#9e9e9e',
};

const healthLabels: Record<KPIData['health'], string> = {
  good: 'مطلوب',
  warning: 'هشدار',
  critical: 'بحرانی',
  neutral: 'عادی',
};

interface KPICardProps {
  kpi: KPIData;
  formatFn?: (v: number) => string;
}

export const KPICard: React.FC<KPICardProps> = ({
  kpi,
  formatFn = (v) => formatIRR(v),
}) => {
  const borderColor = healthColors[kpi.health];
  const isUp = (kpi.changePct ?? 0) >= 0;

  return (
    <Card sx={{ borderTop: `4px solid ${borderColor}`, height: '100%' }}>
      <CardContent>
        <Typography variant="caption" color="text.secondary" gutterBottom>
          {kpi.label}
        </Typography>
        <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', my: 1 }}>
          {formatFn(kpi.value)} {kpi.unit === 'IRR' ? 'ریال' : kpi.unit}
        </Typography>
        
        {kpi.changePct !== null && (
          <Box display="flex" alignItems="center" gap={0.5}>
            {isUp ? (
              <TrendingUpIcon color="success" fontSize="small" />
            ) : (
              <TrendingDownIcon color="error" fontSize="small" />
            )}
            <Typography
              variant="body2"
              color={isUp ? 'success.main' : 'error.main'}
            >
              {Math.abs(kpi.changePct).toFixed(1)}٪ نسبت به ماه قبل
            </Typography>
          </Box>
        )}
        
        <Chip
          label={healthLabels[kpi.health]}
          size="small"
          sx={{
            mt: 1,
            bgcolor: `${borderColor}22`,
            color: borderColor,
            fontWeight: 'medium',
          }}
        />
      </CardContent>
    </Card>
  );
};