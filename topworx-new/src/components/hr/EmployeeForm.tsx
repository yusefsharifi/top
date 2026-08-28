import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, Select, InputLabel, FormControl
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Employee, EmployeeStatus } from "../../api/hr/types";
import React from "react";
import { Box, Typography, List, ListItem, ListItemText, Button } from "@mui/material";

export const EmployeeDocuments: React.FC<{
  documents: { id: string; name: string; url: string }[];
  onUpload: (file: File) => void;
}> = ({ documents, onUpload }) => (
  <Box>
    <Typography variant="h6" mb={2}>مدارک پرسنلی</Typography>
    <List>
      {documents.map(d => (
        <ListItem key={d.id}>
          <ListItemText
            primary={d.name}
            secondary={<a href={d.url} target="_blank" rel="noopener noreferrer">مشاهده/دانلود</a>}
          />
        </ListItem>
      ))}
    </List>
    <Button variant="outlined" size="small" sx={{ mt: 1 }} component="label">
      بارگذاری مدرک جدید
      <input type="file" hidden onChange={e => e.target.files && onUpload(e.target.files[0])} />
    </Button>
  </Box>
);

const statusOptions: { value: EmployeeStatus; label: string }[] = [
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
  { value: "on_leave", label: "مرخصی" },
  { value: "retired", label: "بازنشسته" },
];

export const EmployeeForm: React.FC<{
  open: boolean;
  onClose: () => void;
  employee?: Employee;
  onSave: (data: any) => void;
}> = ({ open, onClose, employee, onSave }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: employee || {
      code: "",
      firstName: "",
      lastName: "",
      nationalId: "",
      position: "",
      department: "",
      status: "active",
      hireDate: "",
      contractType: "",
      phone: "",
      email: "",
      address: "",
      roles: [],
    },
  });

  useEffect(() => {
    reset(employee || {
      code: "",
      firstName: "",
      lastName: "",
      nationalId: "",
      position: "",
      department: "",
      status: "active",
      hireDate: "",
      contractType: "",
      phone: "",
      email: "",
      address: "",
      roles: [],
    });
  }, [employee, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{employee ? "ویرایش پرسنل" : "افزودن پرسنل جدید"}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Controller
                name="code"
                control={control}
                rules={{ required: "کد پرسنلی الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="کد پرسنلی" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="nationalId"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="کد ملی" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="firstName"
                control={control}
                rules={{ required: "نام الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="نام" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="lastName"
                control={control}
                rules={{ required: "نام خانوادگی الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="نام خانوادگی" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="position"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="سمت" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="department"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="دپارتمان" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>وضعیت</InputLabel>
                    <Select {...field} label="وضعیت">
                      {statusOptions.map((s) => (
                        <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="hireDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ استخدام" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="contractType"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="نوع قرارداد" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تلفن" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="ایمیل" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="آدرس" fullWidth multiline rows={2} />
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