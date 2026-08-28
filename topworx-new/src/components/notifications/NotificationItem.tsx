import React from "react";
import { ListItem, ListItemIcon, ListItemText, IconButton, Badge } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import DeleteIcon from "@mui/icons-material/Delete";

export interface Notification {
  id: string;
  title: string;
  description: string;
  read: boolean;
  createdAt: string;
  type?: "info" | "warning" | "success" | "error";
}

export const NotificationItem: React.FC<{
  notification: Notification;
  onDelete: (id: string) => void;
  onRead: (id: string) => void;
}> = ({ notification, onDelete, onRead }) => (
  <ListItem
    button
    selected={!notification.read}
    onClick={() => !notification.read && onRead(notification.id)}
    sx={{ bgcolor: !notification.read ? "#e3f2fd" : "inherit" }}
    secondaryAction={
      <IconButton edge="end" onClick={() => onDelete(notification.id)}>
        <DeleteIcon />
      </IconButton>
    }
  >
    <ListItemIcon>
      <Badge color="error" variant="dot" invisible={notification.read}>
        <NotificationsIcon color={notification.type === "error" ? "error" : "primary"} />
      </Badge>
    </ListItemIcon>
    <ListItemText
      primary={notification.title}
      secondary={notification.description}
    />
  </ListItem>
);