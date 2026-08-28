import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, Select, InputLabel, FormControl
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Budget, BudgetType } from "../../api/budget/types";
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

const typeOptions: { value: BudgetType; label: string }[] = [
  { value: "annual", label: "سالانه" },
  { value: "monthly", label: "ماهانه" },
  { value: "project", label: "پروژه‌ای" },
];

export const BudgetForm: React.FC<{
  open: boolean;
  onClose: () => void;
  budget?: Budget;
  onSave: (data: any) => void;
  allocations: { id: string; name: string; type: string }[];
}> = ({ open, onClose, budget, onSave, allocations }) => {
  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: budget || {
      title: "",
      type: "annual",
      year: new Date().getFullYear(),
      month: undefined,
      amount: 0,
      allocatedTo: "",
    },
  });

  const type = watch("type");

  useEffect(() => {
    reset(budget || {
      title: "",
      type: "annual",
      year: new Date().getFullYear(),
      month: undefined,
      amount: 0,
      allocatedTo: "",
    });
  }, [budget, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{budget ? "ویرایش بودجه" : "ثبت بودجه جدید"}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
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
                  <FormControl fullWidth>
                    <InputLabel>نوع بودجه</InputLabel>
                    <Select {...field} label="نوع بودجه">
                      {typeOptions.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="allocatedTo"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>تخصیص به</InputLabel>
                    <Select {...field} label="تخصیص به">
                      {allocations.map(a => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="year"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="سال" type="number" fullWidth />
                )}
              />
            </Grid>
            {type === "monthly" && (
              <Grid item xs={6}>
                <Controller
                  name="month"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="ماه" type="number" fullWidth />
                  )}
                />
              </Grid>
            )}
            <Grid item xs={6}>
              <Controller
                name="amount"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="مبلغ بودجه" type="number" fullWidth />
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