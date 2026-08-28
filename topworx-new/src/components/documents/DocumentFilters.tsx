import React from "react";
import { TextField, MenuItem, Box } from "@mui/material";

export const DocumentFilters: React.FC<{
  filters: any;
  onChange: (f: any) => void;
  folders: string[];
}> = ({ filters, onChange, folders }) => (
  <Box display="flex" gap={2} mb={2}>
    <TextField label="جستجو" value={filters.search || ""} onChange={e => onChange({ ...filters, search: e.target.value })} />
    <TextField select label="پوشه" value={filters.folder || ""} onChange={e => onChange({ ...filters, folder: e.target.value })} sx={{ minWidth: 120 }}>
      <MenuItem value="">همه</MenuItem>
      {folders.map(f => <MenuItem key={f} value={f}>{f}</MenuItem>)}
    </TextField>
    <TextField label="برچسب" value={filters.tag || ""} onChange={e => onChange({ ...filters, tag: e.target.value })} />
  </Box>
);