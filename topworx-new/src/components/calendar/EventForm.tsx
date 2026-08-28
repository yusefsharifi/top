import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, Select, InputLabel, FormControl
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { CalendarEvent, EventType } from "../../api/calendar/types";

const eventTypes: { value: EventType; label: string }[] = [
  { value: "meeting", label: "جلسه" },
  { value: "reminder", label: "یادآوری" },
  { value: "holiday", label: "تعطیلی" },
  { value: "birthday", label: "تولد" },
  { value: "task", label: "وظیفه" },
  { value: "custom", label: "سفارشی" },
];

export const EventForm: React.FC<{
  open: boolean;
  onClose: () => void;
  event?: CalendarEvent;
  onSave: (data: any) => void;
  users: { id: string; name: string }[];
}> = ({ open, onClose, event, onSave, users }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: event || {
      title: "",
      description: "",
      type: "meeting",
      start: "",
      end: "",
      participants: [],
      allDay: false,
    },
  });

  useEffect(() => {
    reset(event || {
      title: "",
      description: "",
      type: "meeting",
      start: "",
      end: "",
      participants: [],
      allDay: false,
    });
  }, [event, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{event ? "ویرایش رویداد" : "افزودن رویداد جدید"}</DialogTitle>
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
                name="type"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>نوع رویداد</InputLabel>
                    <Select {...field} label="نوع رویداد">
                      {eventTypes.map((t) => (
                        <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="allDay"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>تمام روز</InputLabel>
                    <Select {...field} label="تمام روز">
                      <MenuItem value={true}>بله</MenuItem>
                      <MenuItem value={false}>خیر</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="start"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="شروع" type="datetime-local" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="end"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="پایان" type="datetime-local" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="participants"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>شرکت‌کنندگان</InputLabel>
                    <Select {...field} label="شرکت‌کنندگان" multiple>
                      {users.map((u) => (
                        <MenuItem key={u.id} value={u.id}>{u.name}</MenuItem>
                      ))}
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