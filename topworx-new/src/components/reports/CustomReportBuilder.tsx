import React, { useState } from "react";
import { Box, Button, TextField, MenuItem, Select, InputLabel, FormControl, Grid, Paper } from "@mui/material";

const dataSources = [
  { value: "finance", label: "مالی" },
  { value: "hr", label: "منابع انسانی" },
  { value: "sales", label: "فروش" },
  { value: "project", label: "پروژه" },
];

const availableFields = {
  finance: ["مبلغ", "تاریخ", "نوع سند"],
  hr: ["نام", "سمت", "تاریخ استخدام"],
  sales: ["مشتری", "مبلغ", "تاریخ"],
  project: ["عنوان پروژه", "وضعیت", "پیشرفت"],
};

export const CustomReportBuilder: React.FC<{ onBuild: (config: any) => void }> = ({ onBuild }) => {
  const [source, setSource] = useState("");
  const [fields, setFields] = useState<string[]>([]);
  const [title, setTitle] = useState("");

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField label="عنوان گزارش" value={title} onChange={e => setTitle(e.target.value)} fullWidth />
        </Grid>
        <Grid item xs={12} sm={4}>
          <FormControl fullWidth>
            <InputLabel>منبع داده</InputLabel>
            <Select value={source} onChange={e => { setSource(e.target.value); setFields([]); }} label="منبع داده">
              {dataSources.map(ds => <MenuItem key={ds.value} value={ds.value}>{ds.label}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={4}>
          <FormControl fullWidth>
            <InputLabel>فیلدها</InputLabel>
            <Select
              multiple
              value={fields}
              onChange={e => setFields(e.target.value as string[])}
              label="فیلدها"
              disabled={!source}
            >
              {(availableFields[source as keyof typeof availableFields] || []).map(f => (
                <MenuItem key={f} value={f}>{f}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Button
            variant="contained"
            disabled={!title || !source || fields.length === 0}
            onClick={() => onBuild({ title, source, fields })}
          >
            ساخت گزارش
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
};