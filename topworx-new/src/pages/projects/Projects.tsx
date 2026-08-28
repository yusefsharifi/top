import React, { useState } from "react";
import { Box, Paper, Snackbar, Alert, Button } from "@mui/material";
import { useProjects, useCreateProject, useUpdateProject, useDeleteProject } from "../../api/projects";
import { ProjectTable } from "../../components/projects/ProjectTable";
import { ProjectForm } from "../../components/projects/ProjectForm";
import { useNavigate } from "react-router-dom";
import { TextField, MenuItem, Grid } from "@mui/material";
import React, { useState } from "react";

const [search, setSearch] = useState("");
const [status, setStatus] = useState("");
const [onlyMine, setOnlyMine] = useState(false);
const currentUserId = "1"; // از AuthContext بگیر

const filtered = data.filter(project =>
  (!search || project.title.includes(search)) &&
  (!status || project.status === status) &&
  (!onlyMine || project.members.some(m => m.id === currentUserId))
);

// در UI:
<Grid container spacing={2} mb={2}>
  <Grid item xs={12} sm={4}>
    <TextField fullWidth label="جستجو" value={search} onChange={e => setSearch(e.target.value)} />
  </Grid>
  <Grid item xs={6} sm={4}>
    <TextField select fullWidth label="وضعیت" value={status} onChange={e => setStatus(e.target.value)}>
      <MenuItem value="">همه</MenuItem>
      <MenuItem value="active">در حال انجام</MenuItem>
      <MenuItem value="completed">تکمیل شده</MenuItem>
      <MenuItem value="paused">متوقف</MenuItem>
      <MenuItem value="cancelled">لغو شده</MenuItem>
    </TextField>
  </Grid>
  <Grid item xs={6} sm={4}>
    <FormControlLabel
      control={<Checkbox checked={onlyMine} onChange={e => setOnlyMine(e.target.checked)} />}
      label="فقط پروژه‌های من"
    />
  </Grid>
</Grid>

// فرض: لیست کاربران را از API یا Context بگیر
const users = [
  { id: "1", name: "مدیر" },
  { id: "2", name: "کاربر نمونه" },
];

export const Projects: React.FC = () => {
  const { data = [], isLoading, refetch } = useProjects();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const [openForm, setOpenForm] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });

  const navigate = useNavigate();

  const handleEdit = (project: any) => {
    setSelected(project);
    setOpenForm(true);
  };

  const handleAdd = () => {
    setSelected(null);
    setOpenForm(true);
  };

  const handleSave = async (data: any) => {
    try {
      if (selected) {
        await updateProject.mutateAsync({ id: selected.id, ...data });
        setSnackbar({ open: true, message: "پروژه با موفقیت ویرایش شد.", severity: "success" });
      } else {
        await createProject.mutateAsync(data);
        setSnackbar({ open: true, message: "پروژه جدید با موفقیت افزوده شد.", severity: "success" });
      }
      setOpenForm(false);
      refetch();
    } catch (e: any) {
      setSnackbar({ open: true, message: e.message || "خطا در ذخیره‌سازی اطلاعات", severity: "error" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProject.mutateAsync(id);
      setSnackbar({ open: true, message: "پروژه حذف شد.", severity: "success" });
      refetch();
    } catch (e: any) {
      setSnackbar({ open: true, message: e.message || "خطا در حذف پروژه", severity: "error" });
    }
  };

  const handleDetails = (id: string) => {
    navigate(`/projects/${id}`);
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Button variant="contained" onClick={handleAdd}>افزودن پروژه جدید</Button>
      </Box>
      <ProjectTable data={data} onEdit={handleEdit} onDelete={handleDelete} onDetails={handleDetails} />
      <ProjectForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        project={selected}
        onSave={handleSave}
        users={users}
      />
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Paper>
  );
};