import React, { useMemo } from "react";
import { Box, Paper, Typography, Chip, IconButton, Tooltip, Stack } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { SalesOrder, SalesOrderStatus } from "../../../types/crm";

export interface SalesOrdersKanbanProps {
  orders: SalesOrder[];
  onEdit: (order: SalesOrder) => void;
  onDelete: (id: number) => void;
  onView: (order: SalesOrder) => void;
  onStatusChange: (id: number, newStatus: SalesOrderStatus) => void;
}

const statuses: SalesOrderStatus[] = ["در انتظار", "ارسال شده", "پرداخت شده", "لغو شده", "آرشیو"];

export const SalesOrdersKanban: React.FC<SalesOrdersKanbanProps> = ({ orders, onEdit, onDelete, onView, onStatusChange }) => {
  const statusMap = useMemo(() => {
    const map: Record<SalesOrderStatus, SalesOrder[]> = { "در انتظار": [], "ارسال شده": [], "پرداخت شده": [], "لغو شده": [], "آرشیو": [] };
    orders.forEach(order => map[order.status].push(order));
    return map;
  }, [orders]);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const fromStatus = result.source.droppableId as SalesOrderStatus;
    const toStatus = result.destination.droppableId as SalesOrderStatus;
    if (fromStatus !== toStatus) {
      const order = statusMap[fromStatus][result.source.index];
      onStatusChange(order.id!, toStatus);
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Box display="flex" gap={2} alignItems="flex-start" sx={{ overflowX: "auto", pb: 2 }}>
        {statuses.map(status => (
          <Droppable droppableId={status} key={status}>
            {(provided, snapshot) => (
              <Paper ref={provided.innerRef} {...provided.droppableProps} sx={{ minWidth: 280, p: 2, bgcolor: snapshot.isDraggingOver ? "grey.100" : "white" }}>
                <Typography variant="h6" align="center" gutterBottom>{status}</Typography>
                <Stack spacing={2}>
                  {statusMap[status].map((order, idx) => (
                    <Draggable draggableId={String(order.id)} index={idx} key={order.id}>
                      {(provided, snapshot) => (
                        <Paper ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} sx={{ p: 1, bgcolor: snapshot.isDragging ? "grey.200" : "white" }}>
                          <Typography fontWeight={600}>{order.orderNumber}</Typography>
                          <Typography variant="body2" color="text.secondary">{order.customerName}</Typography>
                          <Typography variant="body2" color="text.secondary">مبلغ: {order.totalAmount.toLocaleString()} {order.currency}</Typography>
                          <Chip label={order.paymentStatus} size="small" sx={{ mt: 1 }} color={order.paymentStatus === "پرداخت شده" ? "success" : order.paymentStatus === "نیمه پرداخت" ? "warning" : "default"} />
                          <Box display="flex" gap={1} mt={1}>
                            <Tooltip title="مشاهده جزئیات"><IconButton onClick={() => onView(order)}><VisibilityIcon /></IconButton></Tooltip>
                            <Tooltip title="ویرایش"><IconButton onClick={() => onEdit(order)}><EditIcon /></IconButton></Tooltip>
                            <Tooltip title="حذف"><IconButton onClick={() => onDelete(order.id!)}><DeleteIcon color="error" /></IconButton></Tooltip>
                          </Box>
                        </Paper>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </Stack>
              </Paper>
            )}
          </Droppable>
        ))}
      </Box>
    </DragDropContext>
  );
}; 