import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, Select, InputLabel, FormControl
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Asset, AssetCategory } from "../../api/assets/types";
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
      <MenuItem value="it"><Checkbox checked={roles.includes("it")} /> <ListItemText primary="فناوری اطلاعات" /></MenuItem>
      {/* ... */}
    </Select>
  </FormControl>
)}

<Button onClick={() => archiveAsset(asset.id)}>آرشیو</Button>

{asset.projectId && (
  <Button onClick={() => navigate(`/projects/${asset.projectId}`)} size="small" color="primary">
    مشاهده پروژه
  </Button>
)}

const categoryOptions: { value: AssetCategory; label: string }[] = [
  { value: "fixed", label: "اموال ثابت" },
  { value: "equipment", label: "تجهیزات" },
  { value: "vehicle", label: "وسایل نقلیه" },
  { value: "it", label: "فناوری اطلاعات" },
  { value: "other", label: "سایر" },
];

export const AssetForm: React.FC<{
  open: boolean;
  onClose: () => void;
  asset?: Asset;
  onSave: (data: any) => void;
  managers: { id: string; name: string }[];
}> = ({ open, onClose, asset, onSave, managers }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: asset || {
      code: "",
      name: "",
      category: "fixed",
      location: "",
      manager: "",
      value: 0,
      purchaseDate: "",
      warrantyEnd: "",
      insuranceEnd: "",
      status: "active",
    },
  });

  useEffect(() => {
    reset(asset || {
      code: "",
      name: "",
      category: "fixed",
      location: "",
      manager: "",
      value: 0,
      purchaseDate: "",
      warrantyEnd: "",
      insuranceEnd: "",
      status: "active",
    });
  }, [asset, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{asset ? "ویرایش دارایی" : "ثبت دارایی جدید"}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Controller
                name="code"
                control={control}
                rules={{ required: "کد دارایی الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="کد دارایی" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="name"
                control={control}
                rules={{ required: "نام دارایی الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="نام دارایی" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>دسته‌بندی</InputLabel>
                    <Select {...field} label="دسته‌بندی">
                      {categoryOptions.map(c => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="manager"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>مسئول</InputLabel>
                    <Select {...field} label="مسئول">
                      {managers.map(m => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="محل نگهداری" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="value"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="ارزش" type="number" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="purchaseDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ خرید" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="warrantyEnd"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="پایان گارانتی" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="insuranceEnd"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="پایان بیمه" type="date" fullWidth InputLabelProps={{ shrink: true }} />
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
                      <MenuItem value="active">فعال</MenuItem>
                      <MenuItem value="inactive">غیرفعال</MenuItem>
                      <MenuItem value="maintenance">در تعمیر</MenuItem>
                      <MenuItem value="disposed">خارج شده</MenuItem>
                    </Select>
                  </FormControl>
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