import React from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid
} from "@mui/material";
import { useForm } from "react-hook-form";
import { createCustomer, updateCustomer } from "../../api/crm/customers";

export const CustomerForm: React.FC<{
  open: boolean;
  onClose: () => void;
  customer?: any;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}> = ({ open, onClose, customer, onSaved, onError }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: customer || {},
  });

  React.useEffect(() => {
    reset(customer || {});
  }, [customer, reset]);

  const onSubmit = async (data: any) => {
    try {
      if (customer) {
        await updateCustomer(customer.id, data);
        onSaved("مشتری با موفقیت ویرایش شد.");
      } else {
        await createCustomer(data);
        onSaved("مشتری جدید با موفقیت افزوده شد.");
      }
    } catch (e: any) {
      onError(e.message || "خطا در ذخیره‌سازی اطلاعات");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{customer ? "ویرایش مشتری" : "افزودن مشتری جدید"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="نام"
                fullWidth
                {...register("name", { required: "نام الزامی است" })}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="ایمیل"
                fullWidth
                {...register("email", { required: "ایمیل الزامی است" })}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>
            {/* سایر فیلدها */}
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