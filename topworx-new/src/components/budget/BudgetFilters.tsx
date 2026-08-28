import { TextField, MenuItem, Box } from "@mui/material";
const [search, setSearch] = useState("");
const [type, setType] = useState("");
const [status, setStatus] = useState("");

<Box display="flex" gap={2} mb={2}>
  <TextField label="جستجو" value={search} onChange={e => setSearch(e.target.value)} />
  <TextField select label="نوع بودجه" value={type} onChange={e => setType(e.target.value)}>
    <MenuItem value="">همه</MenuItem>
    <MenuItem value="annual">سالانه</MenuItem>
    <MenuItem value="monthly">ماهانه</MenuItem>
    <MenuItem value="project">پروژه‌ای</MenuItem>
  </TextField>
  <TextField select label="وضعیت" value={status} onChange={e => setStatus(e.target.value)}>
    <MenuItem value="">همه</MenuItem>
    <MenuItem value="active">فعال</MenuItem>
    <MenuItem value="closed">بسته‌شده</MenuItem>
    <MenuItem value="over">عبور از سقف</MenuItem>
  </TextField>
</Box>

<TextField select label="وضعیت" value={filters.status || ""} onChange={e => onChange({ ...filters, status: e.target.value })}>
  <MenuItem value="">همه</MenuItem>
  <MenuItem value="active">فعال</MenuItem>
  <MenuItem value="closed">بسته‌شده</MenuItem>
  <MenuItem value="over">عبور از سقف</MenuItem>
  <MenuItem value="archived">آرشیو شده</MenuItem>
</TextField>