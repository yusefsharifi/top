import React, { useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem } from "@mui/material";
import { useForm } from "react-hook-form";

export interface Customer {
  id?: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: "Active" | "Inactive";
}

interface CustomerFormProps {
  open: boolean;
  onClose: () => void;
  customer?: Customer | null;
  onSave: (data: Customer) => void;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({ open, onClose, customer, onSave }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Customer>({
    defaultValues: customer || { name: "", email: "", phone: "", company: "", status: "Active" },
  });

  useEffect(() => {
    reset(customer || { name: "", email: "", phone: "", company: "", status: "Active" });
  }, [customer, reset]);

  const onSubmit = (data: Customer) => {
    onSave(data);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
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
                {...register("email", { required: "ایمیل الزامی است", pattern: { value: /.+@.+\..+/, message: "ایمیل معتبر نیست" } })}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="تلفن"
                fullWidth
                {...register("phone", { required: "تلفن الزامی است" })}
                error={!!errors.phone}
                helperText={errors.phone?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="شرکت"
                fullWidth
                {...register("company", { required: "شرکت الزامی است" })}
                error={!!errors.company}
                helperText={errors.company?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                label="وضعیت"
                fullWidth
                {...register("status", { required: true })}
                defaultValue={customer?.status || "Active"}
              >
                <MenuItem value="Active">فعال</MenuItem>
                <MenuItem value="Inactive">غیرفعال</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>انصراف</Button>
          <Button type="submit" variant="contained">{customer ? "ذخیره" : "افزودن"}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}; 