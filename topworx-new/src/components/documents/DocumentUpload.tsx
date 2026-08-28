import React, { useState } from "react";
import { Button, TextField, Box, Chip, MenuItem, Select, InputLabel, FormControl } from "@mui/material";
import { useUploadDocument } from "../../api/documents";
import { FormControl, InputLabel, Select, MenuItem, Checkbox, ListItemText } from "@mui/material";
import { useNotificationSnackbar } from "../../core/notifications/NotificationSnackbarProvider";

const { showNotification } = useNotificationSnackbar();

const handleUpload = async () => {
  // ... آپلود سند ...
  showNotification("سند جدید با موفقیت بارگذاری شد", "success");
};

const handleDelete = async (id: string) => {
  // ... حذف سند ...
  showNotification("سند حذف شد", "info");
};
const [access, setAccess] = useState<"public" | "private" | "role">("private");
const [roles, setRoles] = useState<string[]>([]);

<FormControl>
  <InputLabel>دسترسی</InputLabel>
  <Select value={access} onChange={e => setAccess(e.target.value)} label="دسترسی">
    <MenuItem value="public">عمومی</MenuItem>
    <MenuItem value="private">خصوصی</MenuItem>
    <MenuItem value="role">نقش‌محور</MenuItem>
  </Select>
</FormControl>
{access === "role" && (
  <FormControl>
    <InputLabel>نقش‌ها</InputLabel>
    <Select
      multiple
      value={roles}
      onChange={e => setRoles(e.target.value as string[])}
      renderValue={selected => (selected as string[]).join(", ")}
    >
      <MenuItem value="admin"><Checkbox checked={roles.includes("admin")} /> <ListItemText primary="مدیر" /></MenuItem>
      <MenuItem value="finance"><Checkbox checked={roles.includes("finance")} /> <ListItemText primary="مالی" /></MenuItem>
      <MenuItem value="hr"><Checkbox checked={roles.includes("hr")} /> <ListItemText primary="منابع انسانی" /></MenuItem>
      {/* ... */}
    </Select>
  </FormControl>
)}

export const DocumentUpload: React.FC<{ folders: string[]; onUploaded: () => void }> = ({ folders, onUploaded }) => {
  const [file, setFile] = useState<File | null>(null);
  const [folder, setFolder] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const upload = useUploadDocument();

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    formData.append("tags", JSON.stringify(tags));
    await upload.mutateAsync(formData);
    setFile(null); setFolder(""); setTags([]); setTagInput("");
    onUploaded();
  };

  return (
    <Box display="flex" gap={2} alignItems="center" mb={2}>
      <Button component="label" variant="contained">
        انتخاب فایل
        <input type="file" hidden onChange={e => setFile(e.target.files?.[0] || null)} />
      </Button>
      <FormControl>
        <InputLabel>پوشه</InputLabel>
        <Select value={folder} onChange={e => setFolder(e.target.value)} label="پوشه" sx={{ minWidth: 120 }}>
          {folders.map(f => <MenuItem key={f} value={f}>{f}</MenuItem>)}
        </Select>
      </FormControl>
      <TextField
        label="برچسب"
        value={tagInput}
        onChange={e => setTagInput(e.target.value)}
        onKeyDown={e => {
          if (e.key === "Enter" && tagInput) {
            setTags([...tags, tagInput]); setTagInput("");
          }
        }}
        sx={{ width: 120 }}
      />
      {tags.map(tag => <Chip key={tag} label={tag} onDelete={() => setTags(tags.filter(t => t !== tag))} />)}
      <Button variant="contained" color="success" onClick={handleUpload} disabled={!file || !folder}>بارگذاری</Button>
    </Box>
  );
};