// topworx-new/src/components/tasks/TaskKanban.tsx
import React from "react";
import { Box, Paper, Typography, Chip, IconButton, Tooltip } from "@mui/material";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Task } from "../../api/tasks/types";
import EditIcon from "@mui/icons-material/Edit";
import { statusLabels } from "./TaskTable";

const statusOrder: Task["status"][] = ["todo", "in_progress", "done", "cancelled"];

export const TaskKanban: React.FC<{
  tasks: Task[];
  onEdit: (task: Task) => void;
  onStatusChange: (taskId: string, newStatus: Task["status"]) => void;
}> = ({ tasks, onEdit, onStatusChange }) => {
  const columns = statusOrder.map((status) => ({
    status,
    tasks: tasks.filter((t) => t.status === status),
  }));

  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    const { draggableId, destination, source } = result;
    const newStatus = statusOrder[destination.droppableId];
    if (newStatus && newStatus !== statusOrder[source.droppableId]) {
      onStatusChange(draggableId, newStatus);
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Box display="flex" gap={2} alignItems="flex-start" overflow="auto">
        {columns.map((col, idx) => (
          <Droppable droppableId={String(idx)} key={col.status}>
            {(provided) => (
              <Paper
                ref={provided.innerRef}
                {...provided.droppableProps}
                sx={{ minWidth: 270, p: 2, bgcolor: "#f5f5f5" }}
              >
                <Typography variant="h6" mb={2}>{statusLabels[col.status]}</Typography>
                {col.tasks.map((task, i) => (
                  <Draggable draggableId={task.id} index={i} key={task.id}>
                    {(prov) => (
                      <Paper
                        ref={prov.innerRef}
                        {...prov.draggableProps}
                        {...prov.dragHandleProps}
                        sx={{ mb: 2, p: 1.5, bgcolor: "#fff", boxShadow: 1 }}
                      >
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography fontWeight="bold">{task.title}</Typography>
                          <Tooltip title="ویرایش">
                            <IconButton size="small" onClick={() => onEdit(task)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                        <Typography fontSize={13} color="text.secondary" mb={1}>{task.assignee.name}</Typography>
                        <Chip label={task.priority === "high" ? "زیاد" : task.priority === "medium" ? "متوسط" : "کم"}
                              color={task.priority === "high" ? "error" : task.priority === "medium" ? "primary" : "default"}
                              size="small" />
                      </Paper>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </Paper>
            )}
          </Droppable>
        ))}
      </Box>
    </DragDropContext>
  );
};