import React, { useEffect } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem, Select, InputLabel, FormControl
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { Task, TaskPriority, TaskStatus } from "../../api/tasks/types";

export const TaskForm: React.FC<{
  open: boolean;
  onClose: () => void;
  task?: Task;
  onSave: (data: any) => void;
  users: { id: string; name: string }[];
}> = ({ open, onClose, task, onSave, users }) => {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: task || {
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      assignee: "",
      dueDate: "",
    },
  });

  useEffect(() => {
    reset(task || {
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      assignee: "",
      dueDate: "",
    });
  }, [task, reset]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{task ? "ویرایش وظیفه" : "افزودن وظیفه جدید"}</DialogTitle>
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
                  <TextField {...field} label="توضیحات" fullWidth multiline rows={3} />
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
                      <MenuItem value="todo">در انتظار</MenuItem>
                      <MenuItem value="in_progress">در حال انجام</MenuItem>
                      <MenuItem value="done">انجام شده</MenuItem>
                      <MenuItem value="cancelled">لغو شده</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>اولویت</InputLabel>
                    <Select {...field} label="اولویت">
                      <MenuItem value="low">کم</MenuItem>
                      <MenuItem value="medium">متوسط</MenuItem>
                      <MenuItem value="high">زیاد</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Controller
                name="assignee"
                control={control}
                rules={{ required: "انتخاب مسئول الزامی است" }}
                render={({ field, fieldState }) => (
                  <FormControl fullWidth>
                    <InputLabel>مسئول</InputLabel>
                    <Select {...field} label="مسئول" error={!!fieldState.error}>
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
                name="dueDate"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="تاریخ سررسید" type="date" fullWidth InputLabelProps={{ shrink: true }} />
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