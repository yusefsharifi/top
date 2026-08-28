import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Button,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Build as BuildIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { FixedAsset, AssetDepreciation } from '../../../types/accounting';
import { accountingApi } from '../../../api/accounting';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`assets-tabpanel-${index}`}
      aria-labelledby={`assets-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export const FixedAssetsManagement: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<FixedAsset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<FixedAsset | null>(null);
  const [assetDepreciations, setAssetDepreciations] = useState<AssetDepreciation[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [depreciationData, setDepreciationData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);

  const loadAssets = async () => {
    try {
      setLoading(true);
      const response = await accountingApi.fixedAssets.getAll({ limit: 100 });
      setAssets(response.data);

      // Mock data for charts
      setDepreciationData([
        { month: 'فروردین', depreciation: 150000, accumulated: 150000 },
        { month: 'اردیبهشت', depreciation: 150000, accumulated: 300000 },
        { month: 'خرداد', depreciation: 150000, accumulated: 450000 },
        { month: 'تیر', depreciation: 150000, accumulated: 600000 },
        { month: 'مرداد', depreciation: 150000, accumulated: 750000 },
        { month: 'شهریور', depreciation: 150000, accumulated: 900000 },
      ]);

      setCategoryData([
        { category: 'ساختمان', value: 3000000, percentage: 50 },
        { category: 'ماشین‌آلات', value: 1800000, percentage: 30 },
        { category: 'وسایل نقلیه', value: 600000, percentage: 10 },
        { category: 'تجهیزات اداری', value: 300000, percentage: 5 },
        { category: 'سایر', value: 300000, percentage: 5 },
      ]);
    } catch (error) {
      console.error('Error loading assets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleViewAsset = async (asset: FixedAsset) => {
    try {
      const depreciationsResponse = await accountingApi.fixedAssets.getDepreciation(asset.id, {});
      setAssetDepreciations(depreciationsResponse.data);
      setSelectedAsset(asset);
      setDialogOpen(true);
    } catch (error) {
      console.error('Error loading asset depreciations:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR').format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'disposed': return 'error';
      case 'sold': return 'warning';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'فعال';
      case 'disposed': return 'از رده خارج';
      case 'sold': return 'فروخته شده';
      default: return status;
    }
  };

  const getDepreciationMethodLabel = (method: string) => {
    switch (method) {
      case 'straight_line': return 'خط مستقیم';
      case 'declining_balance': return 'تراز نزولی';
      case 'sum_of_years': return 'مجموع سنوات';
      default: return method;
    }
  };

  const calculateDepreciationRate = (asset: FixedAsset) => {
    return ((asset.purchase_cost - asset.salvage_value) / asset.useful_life) / asset.purchase_cost * 100;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  const totalAssets = assets.reduce((sum, asset) => sum + asset.current_value, 0);
  const totalDepreciation = assets.reduce((sum, asset) => sum + asset.accumulated_depreciation, 0);
  const netAssets = totalAssets - totalDepreciation;

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          مدیریت دارایی‌های ثابت
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="بارگذاری مجدد">
            <IconButton onClick={loadAssets} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button variant="contained" startIcon={<AddIcon />}>
            افزودن دارایی جدید
          </Button>
        </Box>
      </Box>

      {/* Assets Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AccountBalanceIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {assets.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    کل دارایی‌ها
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TrendingUpIcon sx={{ fontSize: 32, color: 'success.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(totalAssets)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ارزش کل دارایی‌ها
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TrendingDownIcon sx={{ fontSize: 32, color: 'warning.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(totalDepreciation)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    استهلاک انباشته
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <BuildIcon sx={{ fontSize: 32, color: 'info.main' }} />
                <Box>
                  <Typography variant="h4" component="div">
                    {formatCurrency(netAssets)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ارزش خالص دارایی‌ها
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
      </Grid>

      {/* Depreciation Chart */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          روند استهلاک
        </Typography>
        <Box sx={{ height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={depreciationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Line type="monotone" dataKey="depreciation" stroke="#8884d8" name="استهلاک ماهانه" />
              <Line type="monotone" dataKey="accumulated" stroke="#82ca9d" name="استهلاک انباشته" />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Asset Categories Distribution */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          توزیع دارایی‌ها بر اساس دسته‌بندی
        </Typography>
        <Box sx={{ height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'][index]} />
                ))}
              </Pie>
              <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
            </PieChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="assets tabs">
            <Tab label="لیست دارایی‌ها" />
            <Tab label="گزارش استهلاک" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>کد</TableCell>
                  <TableCell>نام دارایی</TableCell>
                  <TableCell>دسته‌بندی</TableCell>
                  <TableCell>محل</TableCell>
                  <TableCell align="right">ارزش خرید</TableCell>
                  <TableCell align="right">ارزش فعلی</TableCell>
                  <TableCell align="right">استهلاک انباشته</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell align="center">عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assets.map((asset) => (
                  <TableRow key={asset.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {asset.code}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {asset.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={asset.category} size="small" />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {asset.location || '-'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(asset.purchase_cost)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(asset.current_value)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(asset.accumulated_depreciation)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(asset.status)}
                        color={getStatusColor(asset.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="مشاهده جزئیات">
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleViewAsset(asset)}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="ویرایش">
                          <IconButton size="small" color="primary">
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                          <IconButton size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>دارایی</TableCell>
                  <TableCell>دوره</TableCell>
                  <TableCell align="right">مبلغ استهلاک</TableCell>
                  <TableCell align="right">استهلاک انباشته</TableCell>
                  <TableCell align="right">ارزش دفتری</TableCell>
                  <TableCell>تاریخ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assetDepreciations.map((depreciation) => (
                  <TableRow key={depreciation.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {depreciation.asset_name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(depreciation.period_start)} - {formatDate(depreciation.period_end)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(depreciation.depreciation_amount)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(depreciation.accumulated_depreciation)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontFamily="monospace">
                        {formatCurrency(depreciation.book_value)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(depreciation.created_at)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>

      {/* Asset Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6">
            جزئیات دارایی: {selectedAsset?.name}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedAsset && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    کد دارایی
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedAsset.code}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    دسته‌بندی
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedAsset.category}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تاریخ خرید
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(selectedAsset.purchase_date)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    عمر مفید
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedAsset.useful_life} سال
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    ارزش خرید
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    {formatCurrency(selectedAsset.purchase_cost)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    ارزش اسقاط
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatCurrency(selectedAsset.salvage_value)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    روش استهلاک
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {getDepreciationMethodLabel(selectedAsset.depreciation_method)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    نرخ استهلاک سالانه
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {calculateDepreciationRate(selectedAsset).toFixed(2)}%
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    ارزش فعلی
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    {formatCurrency(selectedAsset.current_value)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    استهلاک انباشته
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatCurrency(selectedAsset.accumulated_depreciation)}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    محل
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedAsset.location || 'مشخص نشده'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    توضیحات
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedAsset.description || 'توضیحی ثبت نشده'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    وضعیت
                  </Typography>
                  <Chip
                    label={getStatusLabel(selectedAsset.status)}
                    color={getStatusColor(selectedAsset.status)}
                    sx={{ mb: 2 }}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" sx={{ mb: 2 }}>
                جدول استهلاک
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>دوره</TableCell>
                      <TableCell align="right">استهلاک دوره</TableCell>
                      <TableCell align="right">استهلاک انباشته</TableCell>
                      <TableCell align="right">ارزش دفتری</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {assetDepreciations.map((depreciation) => (
                      <TableRow key={depreciation.id}>
                        <TableCell>
                          {formatDate(depreciation.period_start)} - {formatDate(depreciation.period_end)}
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(depreciation.depreciation_amount)}
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(depreciation.accumulated_depreciation)}
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(depreciation.book_value)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            بستن
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}; 