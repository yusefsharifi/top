import React, { useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { SalesInvoice, PaymentStatus } from "../../../types/crm";

export interface SalesInvoiceFormProps {
  open: boolean;
  onClose: () => void;
  invoice?: SalesInvoice | null;
  onSave: (data: SalesInvoice) => void;
}

const paymentStatuses: PaymentStatus[] = ["پرداخت نشده", "نیمه پرداخت", "پرداخت شده"];

export const SalesInvoiceForm: React.FC<SalesInvoiceFormProps> = ({ open, onClose, invoice, onSave }) => {
  const { control, handleSubmit, reset } = useForm<SalesInvoice>({
    defaultValues: invoice || {
      invoiceNumber: "",
      orderId: 0,
      customerId: 0,
      customerName: "",
      invoiceDate: new Date(),
      dueDate: new Date(),
      amount: 0,
      taxAmount: 0,
      totalAmount: 0,
      currency: "تومان",
      status: "پرداخت نشده",
      paymentMethod: undefined,
      paymentDate: undefined,
      attachment: undefined,
      notes: "",
    },
  });

  useEffect(() => {
    if (invoice) reset(invoice);
    else reset({
      invoiceNumber: "",
      orderId: 0,
      customerId: 0,
      customerName: "",
      invoiceDate: new Date(),
      dueDate: new Date(),
      amount: 0,
      taxAmount: 0,
      totalAmount: 0,
      currency: "تومان",
      status: "پرداخت نشده",
      paymentMethod: undefined,
      paymentDate: undefined,
      attachment: undefined,
      notes: "",
    });
  }, [invoice, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{invoice ? "ویرایش فاکتور فروش" : "افزودن فاکتور فروش"}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="invoiceNumber"
                control={control}
                rules={{ required: "شماره فاکتور الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="شماره فاکتور" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="customerName"
                control={control}
                rules={{ required: "نام مشتری الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="نام مشتری" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="invoiceDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ فاکتور" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="dueDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ سررسید" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Controller
                name="amount"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="مبلغ" type="number" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Controller
                name="taxAmount"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="مالیات" type="number" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Controller
                name="totalAmount"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="جمع کل" type="number" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="currency"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="واحد پول" select fullWidth>
                    <MenuItem value="تومان">تومان</MenuItem>
                    <MenuItem value="دلار">دلار</MenuItem>
                    <MenuItem value="یورو">یورو</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="وضعیت پرداخت" select fullWidth>
                    {paymentStatuses.map((s) => (
                      <MenuItem key={s} value={s}>{s}</MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="یادداشت" fullWidth multiline rows={2} />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>انصراف</Button>
          <Button type="submit" variant="contained">ذخیره</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 