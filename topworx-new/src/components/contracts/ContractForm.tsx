import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, Select, InputLabel, FormControl
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Contract, ContractStatus } from "../../api/contracts/types";
import { FormControl, InputLabel, Select, MenuItem, Checkbox, ListItemText } from "@mui/material";

const [access, setAccess] = useState<"public" | "private" | "role">("private");
const [roles, setRoles] = useState<string[]>([]);

<FormControl>
  <InputLabel>دسترسی</InputLabel>
  <Select value={access} onChange={e => setAccess(e.target.value)} label="دسترسی">
    <MenuItem value="public">عمومی</MenuItem>
    <MenuItem value="private">خصوصی</MenuItem>
    <MenuItem value="role">نقش‌محور</MenuItem>
  </Select>
</FormControl>
{access === "role" && (
  <FormControl>
    <InputLabel>نقش‌ها</InputLabel>
    <Select
      multiple
      value={roles}
      onChange={e => setRoles(e.target.value as string[])}
      renderValue={selected => (selected as string[]).join(", ")}
    >
      <MenuItem value="admin"><Checkbox checked={roles.includes("admin")} /> <ListItemText primary="مدیر" /></MenuItem>
      <MenuItem value="finance"><Checkbox checked={roles.includes("finance")} /> <ListItemText primary="مالی" /></MenuItem>
      <MenuItem value="hr"><Checkbox checked={roles.includes("hr")} /> <ListItemText primary="منابع انسانی" /></MenuItem>
      {/* ... */}
    </Select>
  </FormControl>
)}

<FormControl>
  <InputLabel>پروژه مرتبط</InputLabel>
  <Select value={relatedProjectId} onChange={e => setRelatedProjectId(e.target.value)} label="پروژه مرتبط">
    <MenuItem value="">بدون پروژه</MenuItem>
    {projects.map(p => <MenuItem key={p.id} value={p.id}>{p.title}</MenuItem>)}
  </Select>
</FormControl>

const statusOptions: { value: ContractStatus; label: string }[] = [
  { value: "active", label: "فعال" },
  { value: "expired", label: "منقضی" },
  { value: "terminated", label: "فسخ‌شده" },
  { value: "renewed", label: "تمدیدشده" },
];

export const ContractForm: React.FC<{
  open: boolean;
  onClose: () => void;
  contract?: Contract;
  onSave: (formData: FormData) => void;
  parties: { id: string; name: string; type: string }[];
}> = ({ open, onClose, contract, onSave, parties }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: contract || {
      title: "",
      type: "",
      party: "",
      status: "active",
      startDate: "",
      endDate: "",
    },
  });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    reset(contract || {
      title: "",
      type: "",
      party: "",
      status: "active",
      startDate: "",
      endDate: "",
    });
    setFile(null);
  }, [contract, reset]);

  const handleSave = (data: any) => {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => formData.append(k, v));
    if (file) formData.append("file", file);
    onSave(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{contract ? "ویرایش قرارداد" : "ثبت قرارداد جدید"}</DialogTitle>
      <form onSubmit={handleSubmit(handleSave)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Controller
                name="title"
                control={control}
                rules={{ required: "عنوان الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="عنوان" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="نوع قرارداد" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="party"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>طرف قرارداد</InputLabel>
                    <Select {...field} label="طرف قرارداد">
                      {parties.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                    </Select>
                  </FormControl>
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
                      {statusOptions.map(s => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ شروع" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="endDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ پایان" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Button component="label" variant="outlined">
                انتخاب فایل قرارداد
                <input type="file" hidden onChange={e => setFile(e.target.files?.[0] || null)} />
              </Button>
              {file && <span style={{ marginRight: 8 }}>{file.name}</span>}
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