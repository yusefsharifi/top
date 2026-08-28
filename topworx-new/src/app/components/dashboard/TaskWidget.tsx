import React, { useEffect, useState } from "react";
import { Paper, Typography, List, ListItem, ListItemText, Checkbox, Box, CircularProgress } from "@mui/material";

interface Task {
  id: string;
  title: string;
  done: boolean;
}

// شبیه‌سازی دریافت داده از API
const fetchTasks = (): Promise<Task[]> =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve([
          { id: "1", title: "تماس با مشتری جدید", done: false },
          { id: "2", title: "بررسی فاکتورهای پرداخت نشده", done: true },
          { id: "3", title: "پاسخ به تیکت پشتیبانی", done: false },
        ]),
      1000
    )
  );

export const TaskWidget: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks().then((data) => {
      setTasks(data);
      setLoading(false);
    });
  }, []);

  const handleToggle = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  return (
    <Paper sx={{ p: 2, minHeight: 180, borderRadius: 3, boxShadow: 2 }} elevation={3}>
      <Typography variant="subtitle1" fontWeight={700} color="text.secondary" sx={{ mb: 2 }}>
        وظایف من
      </Typography>
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 100 }}>
          <CircularProgress size={32} />
        </Box>
      ) : (
        <List dense>
          {tasks.map((task) => (
            <ListItem key={task.id} sx={{ borderRadius: 2, mb: 1 }}>
              <Checkbox checked={task.done} onChange={() => handleToggle(task.id)} />
              <ListItemText
                primary={task.title}
                primaryTypographyProps={{ sx: { textDecoration: task.done ? "line-through" : "none" } }}
              />
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );
} 