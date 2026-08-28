import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, Select, InputLabel, FormControl
} from "@mui/material";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { Payroll, PayrollItem } from "../../api/payroll/types";

const itemTypes = [
  { value: "base", label: "حقوق پایه" },
  { value: "bonus", label: "پاداش" },
  { value: "overtime", label: "اضافه‌کاری" },
  { value: "loan", label: "وام" },
  { value: "insurance", label: "بیمه" },
  { value: "tax", label: "مالیات" },
  { value: "deduction", label: "کسورات" },
  { value: "custom", label: "سفارشی" },
];

export const PayrollForm: React.FC<{
  open: boolean;
  onClose: () => void;
  payroll?: Payroll;
  onSave: (data: any) => void;
  employees: { id: string; name: string }[];
}> = ({ open, onClose, payroll, onSave, employees }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: payroll || {
      employeeId: "",
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  useEffect(() => {
    reset(payroll || {
      employeeId: "",
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      items: [],
    });
  }, [payroll, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{payroll ? "ویرایش فیش حقوقی" : "ثبت فیش حقوقی جدید"}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <Controller
                name="employeeId"
                control={control}
                rules={{ required: "انتخاب پرسنل الزامی است" }}
                render={({ field, fieldState }) => (
                  <FormControl fullWidth>
                    <InputLabel>پرسنل</InputLabel>
                    <Select {...field} label="پرسنل" error={!!fieldState.error}>
                      {employees.map(e => <MenuItem key={e.id} value={e.id}>{e.name}</MenuItem>)}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={4}>
              <Controller
                name="month"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="ماه" type="number" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={4}>
              <Controller
                name="year"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="سال" type="number" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Button variant="outlined" onClick={() => append({ type: "base", title: "", amount: 0 })}>افزودن آیتم حقوقی</Button>
            </Grid>
            {fields.map((item, idx) => (
              <React.Fragment key={item.id}>
                <Grid item xs={3}>
                  <Controller
                    name={`items.${idx}.type`}
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth>
                        <InputLabel>نوع</InputLabel>
                        <Select {...field} label="نوع">
                          {itemTypes.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid item xs={5}>
                  <Controller
                    name={`items.${idx}.title`}
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="شرح" fullWidth />
                    )}
                  />
                </Grid>
                <Grid item xs={3}>
                  <Controller
                    name={`items.${idx}.amount`}
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="مبلغ" type="number" fullWidth />
                    )}
                  />
                </Grid>
                <Grid item xs={1}>
                  <Button color="error" onClick={() => remove(idx)}>حذف</Button>
                </Grid>
              </React.Fragment>
            ))}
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