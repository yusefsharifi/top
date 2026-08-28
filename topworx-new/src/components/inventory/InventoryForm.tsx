import { FormControl, InputLabel, Select, MenuItem, Checkbox, ListItemText } from "@mui/material";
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
      <MenuItem value="warehouse"><Checkbox checked={roles.includes("warehouse")} /> <ListItemText primary="انباردار" /></MenuItem>
      <MenuItem value="finance"><Checkbox checked={roles.includes("finance")} /> <ListItemText primary="مالی" /></MenuItem>
      {/* ... */}
    </Select>
  </FormControl>
)}