import React, { useState } from "react";
import {
  IconButton, Badge, Popover, List, Typography, Box, Divider, Button, Tabs, Tab, CircularProgress
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { NotificationItem, Notification } from "./NotificationItem";
import { useNotifications } from "../../api/notifications";
import { TextField } from "@mui/material";

<Box p={2}>
  <TextField
    fullWidth
    size="small"
    placeholder="جستجو در اعلان‌ها..."
    onChange={e => setSearch(e.target.value)}
    sx={{ mb: 1 }}
  />
</Box>

const filtered = notifications.filter(n =>
  (tab === "all" || n.type === tab) &&
  (n.title.includes(search) || n.description.includes(search))
);

const categories = [
  { label: "همه", value: "all" },
  { label: "پیام", value: "info" },
  { label: "هشدار", value: "warning" },
  { label: "موفقیت", value: "success" },
  { label: "خطا", value: "error" },
];

export const NotificationCenter: React.FC = () => {
  const { notifications, isLoading, markAsRead, remove, markAllAsRead } = useNotifications();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [tab, setTab] = useState("all");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = tab === "all"
    ? notifications
    : notifications.filter((n) => n.type === tab);

  return (
    <>
      <IconButton color="inherit" onClick={(e) => setAnchorEl(e.currentTarget)}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        PaperProps={{ sx: { width: 370, maxHeight: 450 } }}
      >
        <Box p={2} display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">اعلان‌ها</Typography>
          <Button size="small" onClick={markAllAsRead}>خواندن همه</Button>
        </Box>
        <Divider />
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 2, minHeight: 36 }}
        >
          {categories.map((cat) => (
            <Tab key={cat.value} label={cat.label} value={cat.value} sx={{ minHeight: 36 }} />
          ))}
        </Tabs>
        <Divider />
        <List sx={{ maxHeight: 320, overflow: "auto" }}>
          {isLoading ? (
            <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
          ) : filtered.length === 0 ? (
            <Typography align="center" color="text.secondary" p={2}>
              هیچ اعلانی وجود ندارد.
            </Typography>
          ) : (
            filtered.map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                onDelete={remove}
                onRead={markAsRead}
              />
            ))
          )}
        </List>
      </Popover>
    </>
  );
};