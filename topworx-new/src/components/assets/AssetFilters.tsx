import { TextField, MenuItem, Box } from "@mui/material";
const [search, setSearch] = useState("");
const [category, setCategory] = useState("");
const [status, setStatus] = useState("");

<Box display="flex" gap={2} mb={2}>
  <TextField label="جستجو" value={search} onChange={e => setSearch(e.target.value)} />
  <TextField select label="دسته‌بندی" value={category} onChange={e => setCategory(e.target.value)}>
    <MenuItem value="">همه</MenuItem>
    <MenuItem value="fixed">اموال ثابت</MenuItem>
    <MenuItem value="equipment">تجهیزات</MenuItem>
    <MenuItem value="vehicle">وسایل نقلیه</MenuItem>
    <MenuItem value="it">فناوری اطلاعات</MenuItem>
    <MenuItem value="other">سایر</MenuItem>
  </TextField>
  <TextField select label="وضعیت" value={status} onChange={e => setStatus(e.target.value)}>
    <MenuItem value="">همه</MenuItem>
    <MenuItem value="active">فعال</MenuItem>
    <MenuItem value="inactive">غیرفعال</MenuItem>
    <MenuItem value="maintenance">در تعمیر</MenuItem>
    <MenuItem value="disposed">خارج شده</MenuItem>
  </TextField>
  <TextField select label="وضعیت" value={filters.status || ""} onChange={e => onChange({ ...filters, status: e.target.value })}>
    <MenuItem value="">همه</MenuItem>
    <MenuItem value="active">فعال</MenuItem>
    <MenuItem value="inactive">غیرفعال</MenuItem>
    <MenuItem value="maintenance">در تعمیر</MenuItem>
    <MenuItem value="disposed">خارج شده</MenuItem>
    <MenuItem value="archived">آرشیو شده</MenuItem>
  </TextField>
</Box>