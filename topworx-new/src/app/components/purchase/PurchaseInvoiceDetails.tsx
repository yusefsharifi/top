import React from 'react';
import { Dialog, DialogTitle, DialogContent, Grid, Typography, Button } from '@mui/material';
import { PurchaseInvoice } from '../../../types/procurement';

interface PurchaseInvoiceDetailsProps {
  open: boolean;
  onClose: () => void;
  invoice: PurchaseInvoice | null;
}

export const PurchaseInvoiceDetails: React.FC<PurchaseInvoiceDetailsProps> = ({ open, onClose, invoice }) => {
  if (!invoice) return null;
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>جزئیات فاکتور خرید</DialogTitle>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">شماره فاکتور:</Typography><Typography>{invoice.invoiceNumber}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">تأمین‌کننده:</Typography><Typography>{invoice.supplierName}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">تاریخ سررسید:</Typography><Typography>{new Date(invoice.dueDate).toLocaleDateString()}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">مبلغ کل:</Typography><Typography>{invoice.totalAmount.toLocaleString()}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">وضعیت پرداخت:</Typography><Typography>{invoice.status}</Typography></Grid>
          <Grid item xs={12} sm={6}><Typography variant="subtitle2">روش پرداخت:</Typography><Typography>{invoice.paymentMethod}</Typography></Grid>
          <Grid item xs={12}><Typography variant="subtitle2">یادداشت:</Typography><Typography>{invoice.notes}</Typography></Grid>
          <Grid item xs={12}>
            {invoice.attachment && (
              <Button variant="outlined" href={invoice.attachment} target="_blank">دانلود/مشاهده فایل فاکتور</Button>
            )}
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}; 