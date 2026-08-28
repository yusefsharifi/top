import React from "react";
import { Paper, Typography, Box } from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export type ChartType = "line" | "bar" | "pie";

export interface ChartWidgetProps {
  title: string;
  data: any[];
  type: ChartType;
  dataKey?: string;
  categoryKey?: string;
  color?: string;
  loading?: boolean;
}

const COLORS = ["#1976d2", "#388e3c", "#fbc02d", "#d32f2f", "#7b1fa2", "#0288d1"];

export const ChartWidget: React.FC<ChartWidgetProps> = ({
  title,
  data,
  type,
  dataKey = "value",
  categoryKey = "name",
  color = "#1976d2",
  loading = false,
}) => {
  return (
    <Paper sx={{ p: 2, height: 320, borderRadius: 3, boxShadow: 2 }} elevation={3}>
      <Typography variant="subtitle1" fontWeight={700} color="text.secondary" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Box sx={{ width: "100%", height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          {type === "line" && (
            <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={categoryKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} dot={{ r: 5 }} />
            </LineChart>
          )}
          {type === "bar" && (
            <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={categoryKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} />
            </BarChart>
          )}
          {type === "pie" && (
            <PieChart>
              <Tooltip />
              <Legend />
              <Pie
                data={data}
                dataKey={dataKey}
                nameKey={categoryKey}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill={color}
                label
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}; 