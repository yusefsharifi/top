import React, { useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Activity, ActivityType, ActivityStatus } from "../../../types/crm";

export interface ActivityFormProps {
  open: boolean;
  onClose: () => void;
  activity?: Activity | null;
  onSave: (data: Activity) => void;
}

const types: ActivityType[] = ["تماس", "جلسه", "ایمیل", "یادداشت", "وظیفه"];
const statuses: ActivityStatus[] = ["برنامه‌ریزی شده", "انجام شده", "لغو شده"];

export const ActivityForm: React.FC<ActivityFormProps> = ({ open, onClose, activity, onSave }) => {
  const { control, handleSubmit, reset } = useForm<Activity>({
    defaultValues: activity || {
      type: "تماس",
      relatedType: "customer",
      relatedId: 0,
      subject: "",
      description: "",
      date: new Date(),
      ownerId: 0,
      ownerName: "",
      status: "برنامه‌ریزی شده",
    },
  });

  useEffect(() => {
    if (activity) reset(activity);
    else reset({
      type: "تماس",
      relatedType: "customer",
      relatedId: 0,
      subject: "",
      description: "",
      date: new Date(),
      ownerId: 0,
      ownerName: "",
      status: "برنامه‌ریزی شده",
    });
  }, [activity, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{activity ? "ویرایش فعالیت/پیگیری" : "افزودن فعالیت/پیگیری"}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="نوع فعالیت" select fullWidth>
                    {types.map((t) => (
                      <MenuItem key={t} value={t}>{t}</MenuItem>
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
            <Grid item xs={12}>
              <Controller
                name="subject"
                control={control}
                rules={{ required: "موضوع الزامی است" }}
                render={({ field, fieldState }) => (
                  <TextField {...field} label="موضوع" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />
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
            <Grid item xs={12} sm={6}>
              <Controller
                name="date"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="ownerName"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="مسئول" fullWidth />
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