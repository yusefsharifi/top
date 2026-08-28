import { TextField, MenuItem, Box } from "@mui/material";

const [search, setSearch] = useState("");
const [category, setCategory] = useState("");
const [warehouse, setWarehouse] = useState("");
const [status, setStatus] = useState("");

<Box display="flex" gap={2} mb={2}>
  <TextField label="جستجو" value={search} onChange={e => setSearch(e.target.value)} />
  <TextField label="دسته‌بندی" value={category} onChange={e => setCategory(e.target.value)} />
  <TextField select label="انبار" value={warehouse} onChange={e => setWarehouse(e.target.value)}>
    <MenuItem value="">همه</MenuItem>
    {/* warehouses.map(w => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>) */}
  </TextField>
  <TextField select label="وضعیت" value={status} onChange={e => setStatus(e.target.value)}>
    <MenuItem value="">همه</MenuItem>
    <MenuItem value="ok">عادی</MenuItem>
    <MenuItem value="low">کمبود</MenuItem>
    <MenuItem value="over">مازاد</MenuItem>
  </TextField>
  <TextField select label="وضعیت" value={filters.status || ""} onChange={e => onChange({ ...filters, status: e.target.value })}>
    <MenuItem value="">همه</MenuItem>
    <MenuItem value="ok">عادی</MenuItem>
    <MenuItem value="low">کمبود</MenuItem>
    <MenuItem value="over">مازاد</MenuItem>
    <MenuItem value="archived">آرشیو شده</MenuItem>
  </TextField>
</Box>