import { Tabs, Tab, Box } from "@mui/material";
const [tab, setTab] = useState(0);

<Tabs value={tab} onChange={(_, v) => setTab(v)}>
  <Tab label="اطلاعات پایه" />
  <Tab label="قراردادها" />
  <Tab label="حضور و غیاب" />
  <Tab label="مدارک" />
  <Tab label="پروژه‌ها" />
  <Tab label="وظایف" />
</Tabs>
<Box hidden={tab !== 0}>{/* اطلاعات پایه */}</Box>
<Box hidden={tab !== 1}><EmployeeContracts ... /></Box>
<Box hidden={tab !== 2}><EmployeeAttendance ... /></Box>
<Box hidden={tab !== 3}><EmployeeDocuments ... /></Box>
{/* ... */}

// فرض: useProjects و useTasks با فیلتر userId
const { data: projects = [] } = useProjects({ memberId: employee.id });
const { data: tasks = [] } = useTasks({ assignee: employee.id });

{/* نمایش لیست پروژه‌ها و وظایف */}