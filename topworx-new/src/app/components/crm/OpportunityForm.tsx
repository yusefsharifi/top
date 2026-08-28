import React, { useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Opportunity, OpportunityStage, OpportunityStatus } from "../../../types/crm";

export interface OpportunityFormProps {
  open: boolean;
  onClose: () => void;
  opportunity?: Opportunity | null;
  onSave: (data: Opportunity) => void;
}

const stages: OpportunityStage[] = ["سرنخ", "مذاکره", "پیشنهاد", "توافق", "برنده", "باخته"];
const statuses: OpportunityStatus[] = ["در انتظار", "فعال", "برنده", "باخته", "آرشیو"];

export const OpportunityForm: React.FC<OpportunityFormProps> = ({ open, onClose, opportunity, onSave }) => {
  const { control, handleSubmit, reset } = useForm<Opportunity>({
    defaultValues: opportunity || {
      title: "",
      customerId: 0,
      customerName: "",
      ownerId: 0,
      ownerName: "",
      stage: "سرنخ",
      amount: 0,
      currency: "تومان",
      probability: 0,
      status: "در انتظار",
      expectedCloseDate: new Date(),
      notes: "",
    },
  });

  useEffect(() => {
    if (opportunity) reset(opportunity);
    else reset({
      title: "",
      customerId: 0,
      customerName: "",
      ownerId: 0,
      ownerName: "",
      stage: "سرنخ",
      amount: 0,
      currency: "تومان",
      probability: 0,
      status: "در انتظار",
      expectedCloseDate: new Date(),
      notes: "",
    });
  }, [opportunity, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{opportunity ? "ویرایش فرصت فروش" : "افزودن فرصت فروش"}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Controller
                name="title"
                control={control}
                rules={{ required: "عنوان الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="عنوان فرصت" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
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
                name="ownerName"
                control={control}
                rules={{ required: "کارشناس فروش الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="کارشناس فروش" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="stage"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="مرحله فرصت" select fullWidth>
                    {stages.map((s) => (
                      <MenuItem key={s} value={s}>{s}</MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="وضعیت" select fullWidth>
                    {statuses.map((s) => (
                      <MenuItem key={s} value={s}>{s}</MenuItem>
                    ))}
                  </TextField>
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
            <Grid item xs={12} sm={4}>
              <Controller
                name="probability"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="درصد احتمال" type="number" fullWidth inputProps={{ min: 0, max: 100 }} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="expectedCloseDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ پیش‌بینی پایان" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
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