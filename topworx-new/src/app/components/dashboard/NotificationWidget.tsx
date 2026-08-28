import React, { useEffect, useState } from "react";
import { Paper, Typography, List, ListItem, ListItemText, Button, Box, CircularProgress } from "@mui/material";

interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

// شبیه‌سازی دریافت داده از API
const fetchNotifications = (): Promise<Notification[]> =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve([
          { id: "1", title: "سفارش جدید", message: "یک سفارش جدید ثبت شد.", date: "1403/05/10", read: false },
          { id: "2", title: "پرداخت موفق", message: "پرداخت مشتری تایید شد.", date: "1403/05/09", read: true },
          { id: "3", title: "تیکت پشتیبانی", message: "یک تیکت جدید دریافت شد.", date: "1403/05/08", read: false },
        ]),
      1000
    )
  );

export const NotificationWidget: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchNotifications().then((data) => {
      setNotifications(data);
      setLoading(false);
    });
  }, []);

  return (
    <Paper sx={{ p: 2, minHeight: 180, borderRadius: 3, boxShadow: 2 }} elevation={3}>
      <Typography variant="subtitle1" fontWeight={700} color="text.secondary" sx={{ mb: 2 }}>
        اعلان‌ها
      </Typography>
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 100 }}>
          <CircularProgress size={32} />
        </Box>
      ) : (
        <List dense>
          {(showAll ? notifications : notifications.slice(0, 2)).map((notif) => (
            <ListItem key={notif.id} sx={{ bgcolor: notif.read ? "grey.100" : "#e3f2fd", borderRadius: 2, mb: 1 }}>
              <ListItemText
                primary={notif.title}
                secondary={notif.message + " - " + notif.date}
                primaryTypographyProps={{ fontWeight: notif.read ? 400 : 700 }}
              />
            </ListItem>
          ))}
        </List>
      )}
      {notifications.length > 2 && (
        <Button size="small" onClick={() => setShowAll((v) => !v)}>
          {showAll ? "نمایش کمتر" : "نمایش همه"}
        </Button>
      )}
    </Paper>
  );
} 