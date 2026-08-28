import React, { useEffect, useState } from "react";
import { Paper, Typography, List, ListItem, ListItemText, Button, Box, CircularProgress } from "@mui/material";

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: string;
}

const fetchEvents = (): Promise<CalendarEvent[]> =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve([
          { id: "1", title: "جلسه تیم توسعه", date: "1403/05/10", type: "meeting" },
          { id: "2", title: "تولد همکار", date: "1403/05/10", type: "birthday" },
          { id: "3", title: "یادآوری پرداخت", date: "1403/05/10", type: "reminder" },
        ]),
      1000
    )
  );

export const CalendarWidget: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchEvents().then((data) => {
      setEvents(data);
      setLoading(false);
    });
  }, []);

  return (
    <Paper sx={{ p: 2, minHeight: 180, borderRadius: 3, boxShadow: 2 }} elevation={3}>
      <Typography variant="subtitle1" fontWeight={700} color="text.secondary" sx={{ mb: 2 }}>
        رویدادهای امروز
      </Typography>
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 100 }}>
          <CircularProgress size={32} />
        </Box>
      ) : (
        <List dense>
          {(showAll ? events : events.slice(0, 2)).map((event) => (
            <ListItem key={event.id} sx={{ borderRadius: 2, mb: 1 }}>
              <ListItemText
                primary={event.title}
                secondary={event.type + " - " + event.date}
                primaryTypographyProps={{ fontWeight: 700 }}
              />
            </ListItem>
          ))}
        </List>
      )}
      {events.length > 2 && (
        <Button size="small" onClick={() => setShowAll((v) => !v)}>
          {showAll ? "نمایش کمتر" : "نمایش همه"}
        </Button>
      )}
    </Paper>
  );
} 