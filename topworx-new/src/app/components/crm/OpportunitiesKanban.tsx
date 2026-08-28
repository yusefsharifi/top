import React, { useMemo } from "react";
import { Box, Paper, Typography, Chip, IconButton, Tooltip, Stack } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Opportunity, OpportunityStage } from "../../../types/crm";

export interface OpportunitiesKanbanProps {
  opportunities: Opportunity[];
  onEdit: (op: Opportunity) => void;
  onDelete: (id: number) => void;
  onView: (op: Opportunity) => void;
  onStageChange: (id: number, newStage: OpportunityStage) => void;
}

const stages: OpportunityStage[] = ["سرنخ", "مذاکره", "پیشنهاد", "توافق", "برنده", "باخته"];

export const OpportunitiesKanban: React.FC<OpportunitiesKanbanProps> = ({ opportunities, onEdit, onDelete, onView, onStageChange }) => {
  const stageMap = useMemo(() => {
    const map: Record<OpportunityStage, Opportunity[]> = { سرنخ: [], مذاکره: [], پیشنهاد: [], توافق: [], برنده: [], باخته: [] };
    opportunities.forEach(op => map[op.stage].push(op));
    return map;
  }, [opportunities]);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const fromStage = result.source.droppableId as OpportunityStage;
    const toStage = result.destination.droppableId as OpportunityStage;
    if (fromStage !== toStage) {
      const op = stageMap[fromStage][result.source.index];
      onStageChange(op.id!, toStage);
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Box display="flex" gap={2} alignItems="flex-start" sx={{ overflowX: "auto", pb: 2 }}>
        {stages.map(stage => (
          <Droppable droppableId={stage} key={stage}>
            {(provided, snapshot) => (
              <Paper ref={provided.innerRef} {...provided.droppableProps} sx={{ minWidth: 280, p: 2, bgcolor: snapshot.isDraggingOver ? "grey.100" : "white" }}>
                <Typography variant="h6" align="center" gutterBottom>{stage}</Typography>
                <Stack spacing={2}>
                  {stageMap[stage].map((op, idx) => (
                    <Draggable draggableId={String(op.id)} index={idx} key={op.id}>
                      {(provided, snapshot) => (
                        <Paper ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} sx={{ p: 1, bgcolor: snapshot.isDragging ? "grey.200" : "white" }}>
                          <Typography fontWeight={600}>{op.title}</Typography>
                          <Typography variant="body2" color="text.secondary">{op.customerName}</Typography>
                          <Typography variant="body2" color="text.secondary">مبلغ: {op.amount.toLocaleString()} {op.currency}</Typography>
                          <Chip label={op.status} size="small" sx={{ mt: 1 }} color={op.status === "برنده" ? "success" : op.status === "باخته" ? "error" : "default"} />
                          <Box display="flex" gap={1} mt={1}>
                            <Tooltip title="مشاهده جزئیات"><IconButton onClick={() => onView(op)}><VisibilityIcon /></IconButton></Tooltip>
                            <Tooltip title="ویرایش"><IconButton onClick={() => onEdit(op)}><EditIcon /></IconButton></Tooltip>
                            <Tooltip title="حذف"><IconButton onClick={() => onDelete(op.id!)}><DeleteIcon color="error" /></IconButton></Tooltip>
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