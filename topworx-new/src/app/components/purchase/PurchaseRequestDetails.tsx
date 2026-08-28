import React from 'react';
import { Dialog, DialogTitle, DialogContent, Grid, Typography, List, ListItem, ListItemText } from '@mui/material';
import { PurchaseRequest } from '../../../types/procurement';

interface PurchaseRequestDetailsProps {
  open: boolean;
  onClose: () => void;
  request: PurchaseRequest | null;
}

export const PurchaseRequestDetails: React.FC<PurchaseRequestDetailsProps> = ({ open, onClose, request }) => {
  if (!request) return null;
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>جزئیات درخواست خرید</DialogTitle>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">شماره درخواست:</Typography><Typography>{request.requestNumber}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">دپارتمان:</Typography><Typography>{request.department}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">تاریخ درخواست:</Typography><Typography>{new Date(request.requestDate).toLocaleDateString()}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">تاریخ مورد نیاز:</Typography><Typography>{new Date(request.requiredDate).toLocaleDateString()}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">اولویت:</Typography><Typography>{request.priority}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">وضعیت:</Typography><Typography>{request.status}</Typography></Grid>
          <Grid item xs={12}><Typography variant="subtitle2">توضیحات:</Typography><Typography>{request.description}</Typography></Grid>
          <Grid item xs={12}><Typography variant="subtitle2">آیتم‌ها:</Typography>
            <List>
              {request.items.map((item, idx) => (
                <ListItem key={idx}>
                  <ListItemText
                    primary={`${item.itemName} (${item.quantity} ${item.unit})`}
                    secondary={`قیمت واحد: ${item.estimatedPrice} | قیمت کل: ${item.totalPrice}`}
                  />
                </ListItem>
              ))}
            </List>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}; 