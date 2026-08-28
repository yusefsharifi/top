import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, Select, InputLabel, FormControl, Chip
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Project, ProjectStatus, ProjectMember } from "../../api/projects/types";
import AttachFileIcon from "@mui/icons-material/AttachFile";
<Grid item xs={12}>
  <Button component="label" startIcon={<AttachFileIcon />}>
    انتخاب فایل پیوست
    <input type="file" hidden onChange={e => setFile(e.target.files?.[0] || null)} />
  </Button>
  {file && <Typography fontSize={13}>{file.name}</Typography>}
</Grid>

const statusOptions: { value: ProjectStatus; label: string }[] = [
  { value: "active", label: "در حال انجام" },
  { value: "completed", label: "تکمیل شده" },
  { value: "paused", label: "متوقف" },
  { value: "cancelled", label: "لغو شده" },
];

export const ProjectForm: React.FC<{
  open: boolean;
  onClose: () => void;
  project?: Project;
  onSave: (data: any) => void;
  users: { id: string; name: string }[];
}> = ({ open, onClose, project, onSave, users }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: project || {
      title: "",
      description: "",
      status: "active",
      startDate: "",
      endDate: "",
      members: [],
    },
  });

  useEffect(() => {
    reset(project || {
      title: "",
      description: "",
      status: "active",
      startDate: "",
      endDate: "",
      members: [],
    });
  }, [project, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{project ? "ویرایش پروژه" : "افزودن پروژه جدید"}</DialogTitle>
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
            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="توضیحات" fullWidth multiline rows={2} />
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
                name="members"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>اعضا</InputLabel>
                    <Select {...field} label="اعضا" multiple renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(selected as string[]).map((id) => {
                          const user = users.find(u => u.id === id);
                          return <Chip key={id} label={user?.name || id} />;
                        })}
                      </Box>
                    )}>
                      {users.map((u) => (
                        <MenuItem key={u.id} value={u.id}>{u.name}</MenuItem>
                      ))}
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