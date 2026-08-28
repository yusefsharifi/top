import React, { useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, IconButton, Box } from "@mui/material";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { SalesOrder, SalesOrderStatus, PaymentStatus, SalesOrderItem } from "../../../types/crm";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

export interface SalesOrderFormProps {
  open: boolean;
  onClose: () => void;
  order?: SalesOrder | null;
  onSave: (data: SalesOrder) => void;
}

const statuses: SalesOrderStatus[] = ["در انتظار", "ارسال شده", "پرداخت شده", "لغو شده", "آرشیو"];
const paymentStatuses: PaymentStatus[] = ["پرداخت نشده", "نیمه پرداخت", "پرداخت شده"];

export const SalesOrderForm: React.FC<SalesOrderFormProps> = ({ open, onClose, order, onSave }) => {
  const { control, handleSubmit, reset } = useForm<SalesOrder>({
    defaultValues: order || {
      orderNumber: "",
      customerId: 0,
      customerName: "",
      opportunityId: undefined,
      status: "در انتظار",
      orderDate: new Date(),
      deliveryDate: undefined,
      totalAmount: 0,
      currency: "تومان",
      paymentStatus: "پرداخت نشده",
      items: [],
      createdBy: 0,
      notes: "",
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  useEffect(() => {
    if (order) reset(order);
    else reset({
      orderNumber: "",
      customerId: 0,
      customerName: "",
      opportunityId: undefined,
      status: "در انتظار",
      orderDate: new Date(),
      deliveryDate: undefined,
      totalAmount: 0,
      currency: "تومان",
      paymentStatus: "پرداخت نشده",
      items: [],
      createdBy: 0,
      notes: "",
    });
  }, [order, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{order ? "ویرایش سفارش فروش" : "افزودن سفارش فروش"}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="orderNumber"
                control={control}
                rules={{ required: "شماره سفارش الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="شماره سفارش" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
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
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="وضعیت سفارش" select fullWidth>
                    {statuses.map((s) => (
                      <MenuItem key={s} value={s}>{s}</MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="paymentStatus"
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
            <Grid item xs={12} sm={6}>
              <Controller
                name="orderDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ سفارش" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="deliveryDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ تحویل" type="date" fullWidth InputLabelProps={{ shrink: true }} />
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
          <Box mt={3}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
              <span>آیتم‌های سفارش</span>
              <Button startIcon={<AddIcon />} onClick={() => append({ productId: 0, productName: "", quantity: 1, unit: "عدد", unitPrice: 0, totalPrice: 0 })}>
                افزودن آیتم
              </Button>
            </Box>
            {fields.map((item, idx) => (
              <Grid container spacing={1} key={item.id} alignItems="center">
                <Grid item xs={3}>
                  <Controller
                    name={`items.${idx}.productName` as const}
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="نام محصول" fullWidth />
                    )}
                  />
                </Grid>
                <Grid item xs={2}>
                  <Controller
                    name={`items.${idx}.quantity` as const}
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="تعداد" type="number" fullWidth />
                    )}
                  />
                </Grid>
                <Grid item xs={2}>
                  <Controller
                    name={`items.${idx}.unit` as const}
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="واحد" fullWidth />
                    )}
                  />
                </Grid>
                <Grid item xs={2}>
                  <Controller
                    name={`items.${idx}.unitPrice` as const}
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="قیمت واحد" type="number" fullWidth />
                    )}
                  />
                </Grid>
                <Grid item xs={2}>
                  <Controller
                    name={`items.${idx}.totalPrice` as const}
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="قیمت کل" type="number" fullWidth />
                    )}
                  />
                </Grid>
                <Grid item xs={1}>
                  <IconButton onClick={() => remove(idx)} color="error"><DeleteIcon /></IconButton>
                </Grid>
              </Grid>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>انصراف</Button>
          <Button type="submit" variant="contained">ذخیره</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 