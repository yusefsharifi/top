import React, { useState, useEffect } from "react";
import {
  Box, Button, Dialog, DialogTitle, DialogContent, DialogActions, Grid, IconButton, Paper, Typography, Snackbar, Alert, useTheme, MenuItem, Select, FormControl, InputLabel
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { KPIWidget } from "./KPIWidget";
import { ChartWidget } from "./ChartWidget";

const defaultWidgets = [
  { id: "kpi1", type: "kpi", props: { title: "مجموع فروش", value: "$24,000", icon: "AttachMoney", color: "#1976d2", description: "در ماه جاری", timeRange: "ماه جاری" } },
  { id: "kpi2", type: "kpi", props: { title: "تعداد مشتریان", value: 150, icon: "People", color: "#388e3c", description: "فعال", timeRange: "ماه جاری" } },
  { id: "chart1", type: "chart", props: { title: "روند فروش ماهانه", data: [ { name: "فروردین", value: 4000 }, { name: "اردیبهشت", value: 3000 }, { name: "خرداد", value: 5000 }, { name: "تیر", value: 7000 }, { name: "مرداد", value: 6000 }, { name: "شهریور", value: 8000 } ], type: "line", dataKey: "value", categoryKey: "name", color: "#1976d2", timeRange: "۶ ماه اخیر" } },
  { id: "chart2", type: "chart", props: { title: "تقسیم‌بندی مشتریان", data: [ { name: "جدید", value: 40 }, { name: "فعال", value: 90 }, { name: "غیرفعال", value: 20 } ], type: "pie", dataKey: "value", categoryKey: "name", timeRange: "ماه جاری" } },
];

const availableWidgets = [
  { id: "kpi3", type: "kpi", props: { title: "سفارشات باز", value: 25, icon: "ShoppingCart", color: "#fbc02d", description: "در انتظار ارسال", timeRange: "ماه جاری" } },
  { id: "kpi4", type: "kpi", props: { title: "درآمد", value: "$12,000", icon: "TrendingUp", color: "#d32f2f", description: "خالص", timeRange: "ماه جاری" } },
  { id: "chart3", type: "chart", props: { title: "روند مشتریان جدید", data: [ { name: "فروردین", value: 10 }, { name: "اردیبهشت", value: 15 }, { name: "خرداد", value: 20 }, { name: "تیر", value: 25 }, { name: "مرداد", value: 30 }, { name: "شهریور", value: 35 } ], type: "bar", dataKey: "value", categoryKey: "name", color: "#388e3c", timeRange: "۶ ماه اخیر" } },
];

const WIDGETS_KEY = "dashboard_widgets";
const USER_ROLE = "admin"; // برای تست RBAC
const timeRanges = ["روز جاری", "هفته جاری", "ماه جاری", "۶ ماه اخیر", "سال جاری"];

export const WidgetManager: React.FC = () => {
  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem(WIDGETS_KEY);
    return saved ? JSON.parse(saved) : defaultWidgets;
  });
  const [addOpen, setAddOpen] = useState(false);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });
  const theme = useTheme();

  useEffect(() => {
    localStorage.setItem(WIDGETS_KEY, JSON.stringify(widgets));
  }, [widgets]);

  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    const reordered = Array.from(widgets);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);
    setWidgets(reordered);
    setSnackbar({ open: true, message: "ترتیب ویجت‌ها ذخیره شد.", severity: "success" });
  };

  const handleAddWidget = (widget: any) => {
    setWidgets((prev: any) => [...prev, widget]);
    setAddOpen(false);
    setSnackbar({ open: true, message: "ویجت جدید اضافه شد.", severity: "success" });
  };

  const handleRemoveWidget = (id: string) => {
    setWidgets((prev: any) => prev.filter((w: any) => w.id !== id));
    setSnackbar({ open: true, message: "ویجت حذف شد.", severity: "success" });
  };

  const handleEditWidget = (idx: number) => setEditIdx(idx);
  const handleEditSave = (newRange: string) => {
    if (editIdx === null) return;
    setWidgets((prev: any) => prev.map((w: any, i: number) => i === editIdx ? { ...w, props: { ...w.props, timeRange: newRange } } : w));
    setEditIdx(null);
    setSnackbar({ open: true, message: "تنظیمات ویجت ذخیره شد.", severity: "success" });
  };

  // RBAC: فقط ادمین می‌تواند ویجت اضافه/حذف/ویرایش کند
  const canEdit = USER_ROLE === "admin";

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h5">مدیریت ویجت‌های داشبورد</Typography>
        {canEdit && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAddOpen(true)}>
            افزودن ویجت
          </Button>
        )}
      </Box>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="dashboard-widgets" direction="horizontal">
          {(provided) => (
            <Grid container spacing={2} ref={provided.innerRef} {...provided.droppableProps}>
              {widgets.map((widget: any, idx: number) => (
                <Draggable key={widget.id} draggableId={widget.id} index={idx}>
                  {(provided, snapshot) => (
                    <Grid item xs={12} md={6} lg={3}
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      style={{ ...provided.draggableProps.style }}
                    >
                      <Paper sx={{ p: 1, position: "relative", bgcolor: theme.palette.mode === "dark" ? "grey.900" : "background.paper" }}>
                        <Box sx={{ position: "absolute", top: 8, left: 8, zIndex: 1, cursor: "grab" }} {...provided.dragHandleProps}>
                          <DragIndicatorIcon color="action" />
                        </Box>
                        {canEdit && (
                          <>
                            <IconButton size="small" sx={{ position: "absolute", top: 8, right: 8, zIndex: 1 }} onClick={() => handleRemoveWidget(widget.id)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" sx={{ position: "absolute", top: 8, right: 40, zIndex: 1 }} onClick={() => handleEditWidget(idx)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </>
                        )}
                        {widget.type === "kpi" ? (
                          <KPIWidget {...widget.props} />
                        ) : (
                          <ChartWidget {...widget.props} />
                        )}
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                          بازه زمانی: {widget.props.timeRange}
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </Grid>
          )}
        </Droppable>
      </DragDropContext>
      <Dialog open={addOpen} onClose={() => setAddOpen(false)}>
        <DialogTitle>افزودن ویجت جدید</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            {availableWidgets.map((widget) => (
              <Grid item xs={12} key={widget.id}>
                <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Box>
                    <Typography variant="subtitle1">{widget.props.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {widget.type === "kpi" ? "KPI" : "نمودار"}
                    </Typography>
                  </Box>
                  <Button variant="outlined" onClick={() => handleAddWidget(widget)}>
                    افزودن
                  </Button>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>بستن</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={editIdx !== null} onClose={() => setEditIdx(null)}>
        <DialogTitle>ویرایش بازه زمانی ویجت</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>بازه زمانی</InputLabel>
            <Select
              value={editIdx !== null ? widgets[editIdx].props.timeRange : ""}
              label="بازه زمانی"
              onChange={e => handleEditSave(e.target.value as string)}
            >
              {timeRanges.map(range => (
                <MenuItem value={range} key={range}>{range}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditIdx(null)}>انصراف</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}; 