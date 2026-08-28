import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  LinearProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Rating,
  Badge,
  Switch,
  FormControlLabel,
  Slider,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Inventory,
  Add,
  Edit,
  Visibility,
  Star,
  TrendingUp,
  TrendingDown,
  Warning,
  CheckCircle,
  Cancel,
  ExpandMore,
  PhotoCamera,
  Description,
  Category,
  Price,
  LocalOffer,
  VisibilityOff,
  VisibilityOn,
} from '@mui/icons-material';

const mockProducts = [
  {
    id: 'PROD-001',
    name: 'لپ‌تاپ Dell XPS 13',
    sku: 'LAP-001',
    category: 'الکترونیک',
    subcategory: 'لپ‌تاپ',
    brand: 'Dell',
    price: 45000000,
    cost: 38000000,
    stock: 15,
    minStock: 5,
    maxStock: 50,
    status: 'active',
    rating: 4.5,
    reviews: 128,
    description: 'لپ‌تاپ فوق‌العاده سبک و قدرتمند با صفحه نمایش 13 اینچی',
    features: [
      'پردازنده Intel Core i7',
      'رم 16GB DDR4',
      'هارد 512GB SSD',
      'صفحه نمایش 13.3 اینچ Full HD',
      'باتری تا 12 ساعت',
    ],
    specifications: {
      weight: '1.2 kg',
      dimensions: '304 x 199 x 15 mm',
      color: 'نقره‌ای',
      warranty: '2 سال',
    },
    images: ['laptop1.jpg', 'laptop2.jpg', 'laptop3.jpg'],
    tags: ['لپ‌تاپ', 'Dell', 'XPS', 'سبک'],
    supplier: 'شرکت Dell ایران',
    supplierContact: '021-12345678',
    lastUpdated: '1402/11/15',
    createdDate: '1402/10/01',
    salesCount: 45,
    revenue: 2025000000,
    profit: 315000000,
  },
  {
    id: 'PROD-002',
    name: 'ماوس بی‌سیم Logitech',
    sku: 'MOU-002',
    category: 'لوازم جانبی',
    subcategory: 'ماوس',
    brand: 'Logitech',
    price: 2500000,
    cost: 1800000,
    stock: 50,
    minStock: 10,
    maxStock: 100,
    status: 'active',
    rating: 4.2,
    reviews: 89,
    description: 'ماوس بی‌سیم با دقت بالا و عمر باتری طولانی',
    features: [
      'اتصال بی‌سیم 2.4GHz',
      'حساسیت 1200 DPI',
      'عمر باتری تا 12 ماه',
      '6 دکمه قابل برنامه‌ریزی',
      'طراحی ارگونومیک',
    ],
    specifications: {
      weight: '95 g',
      dimensions: '125 x 67 x 40 mm',
      color: 'مشکی',
      warranty: '1 سال',
    },
    images: ['mouse1.jpg', 'mouse2.jpg'],
    tags: ['ماوس', 'بی‌سیم', 'Logitech'],
    supplier: 'شرکت Logitech ایران',
    supplierContact: '021-87654321',
    lastUpdated: '1402/11/14',
    createdDate: '1402/09/15',
    salesCount: 120,
    revenue: 300000000,
    profit: 84000000,
  },
  {
    id: 'PROD-003',
    name: 'کیف چرمی مردانه',
    sku: 'BAG-003',
    category: 'پوشاک',
    subcategory: 'کیف',
    brand: 'Leather Craft',
    price: 400000,
    cost: 250000,
    stock: 25,
    minStock: 5,
    maxStock: 30,
    status: 'active',
    rating: 4.0,
    reviews: 56,
    description: 'کیف چرمی با کیفیت بالا و طراحی مدرن',
    features: [
      'چرم طبیعی 100%',
      'زیپ با کیفیت بالا',
      'جیب‌های متعدد',
      'دستگیره چرمی',
      'قابل شستشو',
    ],
    specifications: {
      weight: '800 g',
      dimensions: '30 x 25 x 10 cm',
      color: 'قهوه‌ای',
      warranty: '6 ماه',
    },
    images: ['bag1.jpg', 'bag2.jpg'],
    tags: ['کیف', 'چرم', 'مردانه'],
    supplier: 'کارگاه چرم‌سازی تهران',
    supplierContact: '021-11111111',
    lastUpdated: '1402/11/13',
    createdDate: '1402/08/20',
    salesCount: 78,
    revenue: 31200000,
    profit: 11700000,
  },
];

const productCategories = [
  { value: 'electronics', label: 'الکترونیک' },
  { value: 'accessories', label: 'لوازم جانبی' },
  { value: 'clothing', label: 'پوشاک' },
  { value: 'home', label: 'خانه و آشپزخانه' },
  { value: 'sports', label: 'ورزشی' },
  { value: 'books', label: 'کتاب' },
];

const productStatuses = [
  { value: 'active', label: 'فعال', color: 'success' },
  { value: 'inactive', label: 'غیرفعال', color: 'error' },
  { value: 'draft', label: 'پیش‌نویس', color: 'warning' },
  { value: 'discontinued', label: 'متوقف شده', color: 'error' },
];

export const ProductCatalog: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [tabValue, setTabValue] = useState(0);
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    category: '',
    brand: '',
    price: '',
    cost: '',
    stock: '',
    description: '',
    status: 'active',
  });

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setOpenDialog(true);
  };

  const handleEditProduct = (product: any) => {
    setSelectedProduct(product);
    setNewProduct({
      name: product.name,
      sku: product.sku,
      category: product.category,
      brand: product.brand,
      price: product.price.toString(),
      cost: product.cost.toString(),
      stock: product.stock.toString(),
      description: product.description,
      status: product.status,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedProduct(null);
    setNewProduct({
      name: '',
      sku: '',
      category: '',
      brand: '',
      price: '',
      cost: '',
      stock: '',
      description: '',
      status: 'active',
    });
  };

  const handleSaveProduct = () => {
    // در اینجا محصول ذخیره می‌شود
    handleCloseDialog();
  };

  const getStatusColor = (status: string) => {
    const productStatus = productStatuses.find(s => s.value === status);
    return productStatus ? productStatus.color : 'default';
  };

  const getStatusText = (status: string) => {
    const productStatus = productStatuses.find(s => s.value === status);
    return productStatus ? productStatus.label : 'نامشخص';
  };

  const getStockColor = (stock: number, minStock: number) => {
    if (stock <= minStock) return 'error';
    if (stock <= minStock * 2) return 'warning';
    return 'success';
  };

  const getProfitMargin = (price: number, cost: number) => {
    return ((price - cost) / price) * 100;
  };

  const totalProducts = mockProducts.length;
  const activeProducts = mockProducts.filter(p => p.status === 'active').length;
  const lowStockProducts = mockProducts.filter(p => p.stock <= p.minStock).length;
  const totalRevenue = mockProducts.reduce((sum, p) => sum + p.revenue, 0);

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          کاتالوگ محصولات
        </Typography>
        <Box display="flex" gap={1}>
          <Button variant="outlined" startIcon={<Category />}>
            دسته‌بندی‌ها
          </Button>
          <Button variant="outlined" startIcon={<TrendingUp />}>
            گزارش فروش
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={handleAddProduct}>
            محصول جدید
          </Button>
        </Box>
      </Box>

      {/* Summary Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="primary" gutterBottom>
              {totalProducts}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کل محصولات
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="success.main" gutterBottom>
              {activeProducts}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              محصولات فعال
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="warning.main" gutterBottom>
              {lowStockProducts}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              موجودی کم
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="info.main" gutterBottom>
              {totalRevenue.toLocaleString()} تومان
            </Typography>
            <Typography variant="body2" color="textSecondary">
              کل درآمد
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Alerts */}
      {lowStockProducts > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {lowStockProducts} محصول با موجودی کم وجود دارد که نیاز به سفارش مجدد دارد!
        </Alert>
      )}

      {/* Products List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            لیست محصولات
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>محصول</TableCell>
                  <TableCell>دسته‌بندی</TableCell>
                  <TableCell align="right">قیمت</TableCell>
                  <TableCell align="right">موجودی</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>امتیاز</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mockProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {product.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {product.sku}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={product.category} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="bold">
                        {product.price.toLocaleString()} تومان
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        حاشیه: {getProfitMargin(product.price, product.cost).toFixed(1)}%
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2" color={getStockColor(product.stock, product.minStock) + '.main'}>
                          {product.stock}
                        </Typography>
                        {product.stock <= product.minStock && (
                          <Warning color="warning" fontSize="small" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(product.status)}
                        color={getStatusColor(product.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Rating value={product.rating} readOnly size="small" />
                        <Typography variant="caption">
                          ({product.reviews})
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <IconButton size="small" color="primary">
                          <Visibility />
                        </IconButton>
                        <IconButton size="small" color="secondary" onClick={() => handleEditProduct(product)}>
                          <Edit />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Detailed Product View */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          جزئیات محصولات
        </Typography>
        {mockProducts.map((product, index) => (
          <Accordion key={index} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                <Box>
                  <Typography variant="h6">{product.name}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {product.brand} • {product.category}
                  </Typography>
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  <Chip
                    label={product.price.toLocaleString() + ' تومان'}
                    color="success"
                    size="small"
                  />
                  <Chip
                    label={getStatusText(product.status)}
                    color={getStatusColor(product.status) as any}
                    size="small"
                  />
                  <Rating value={product.rating} readOnly size="small" />
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                    <Tab label="اطلاعات کلی" />
                    <Tab label="ویژگی‌ها" />
                    <Tab label="فروش" />
                  </Tabs>

                  <Box sx={{ mt: 2 }}>
                    {tabValue === 0 && (
                      <Box>
                        <Typography variant="body2" paragraph>
                          {product.description}
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Typography variant="subtitle2">برند:</Typography>
                            <Typography variant="body2">{product.brand}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="subtitle2">دسته‌بندی:</Typography>
                            <Typography variant="body2">{product.category}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="subtitle2">SKU:</Typography>
                            <Typography variant="body2">{product.sku}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="subtitle2">تاریخ ایجاد:</Typography>
                            <Typography variant="body2">{product.createdDate}</Typography>
                          </Grid>
                        </Grid>
                      </Box>
                    )}

                    {tabValue === 1 && (
                      <Box>
                        <Typography variant="subtitle2" gutterBottom>
                          ویژگی‌های محصول:
                        </Typography>
                        <Box component="ul" sx={{ pl: 2 }}>
                          {product.features.map((feature, featureIndex) => (
                            <Typography key={featureIndex} component="li" variant="body2">
                              {feature}
                            </Typography>
                          ))}
                        </Box>

                        <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                          مشخصات فنی:
                        </Typography>
                        <Grid container spacing={2}>
                          {Object.entries(product.specifications).map(([key, value]) => (
                            <Grid item xs={6} key={key}>
                              <Typography variant="body2">
                                <strong>{key}:</strong> {value}
                              </Typography>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}

                    {tabValue === 2 && (
                      <Box>
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Typography variant="subtitle2">تعداد فروش:</Typography>
                            <Typography variant="h6" color="primary">
                              {product.salesCount}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="subtitle2">درآمد کل:</Typography>
                            <Typography variant="h6" color="success.main">
                              {product.revenue.toLocaleString()} تومان
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="subtitle2">سود:</Typography>
                            <Typography variant="h6" color="info.main">
                              {product.profit.toLocaleString()} تومان
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="subtitle2">حاشیه سود:</Typography>
                            <Typography variant="h6" color="warning.main">
                              {getProfitMargin(product.price, product.cost).toFixed(1)}%
                            </Typography>
                          </Grid>
                        </Grid>
                      </Box>
                    )}
                  </Box>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات موجودی
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1} sx={{ mb: 2 }}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">موجودی فعلی:</Typography>
                        <Typography variant="body2" color={getStockColor(product.stock, product.minStock) + '.main'}>
                          {product.stock}
                        </Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">حداقل موجودی:</Typography>
                        <Typography variant="body2">{product.minStock}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">حداکثر موجودی:</Typography>
                        <Typography variant="body2">{product.maxStock}</Typography>
                      </Box>
                    </Box>

                    <Typography variant="subtitle2" gutterBottom>
                      اطلاعات مالی
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1} sx={{ mb: 2 }}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">قیمت فروش:</Typography>
                        <Typography variant="body2">{product.price.toLocaleString()} تومان</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">هزینه خرید:</Typography>
                        <Typography variant="body2">{product.cost.toLocaleString()} تومان</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">سود واحد:</Typography>
                        <Typography variant="body2" color="success.main">
                          {(product.price - product.cost).toLocaleString()} تومان
                        </Typography>
                      </Box>
                    </Box>

                    <Typography variant="subtitle2" gutterBottom>
                      تامین‌کننده
                    </Typography>
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Typography variant="body2">{product.supplier}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        {product.supplierContact}
                      </Typography>
                    </Box>

                    <Box sx={{ mt: 2 }}>
                      <Button variant="outlined" size="small" fullWidth startIcon={<Edit />}>
                        ویرایش محصول
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>

      {/* Add/Edit Product Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedProduct ? 'ویرایش محصول' : 'افزودن محصول جدید'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="نام محصول"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SKU"
                value={newProduct.sku}
                onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>دسته‌بندی</InputLabel>
                <Select
                  value={newProduct.category}
                  label="دسته‌بندی"
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                >
                  {productCategories.map((category) => (
                    <MenuItem key={category.value} value={category.value}>
                      {category.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="برند"
                value={newProduct.brand}
                onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="قیمت فروش"
                type="number"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="هزینه خرید"
                type="number"
                value={newProduct.cost}
                onChange={(e) => setNewProduct({ ...newProduct, cost: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="موجودی"
                type="number"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>وضعیت</InputLabel>
                <Select
                  value={newProduct.status}
                  label="وضعیت"
                  onChange={(e) => setNewProduct({ ...newProduct, status: e.target.value })}
                >
                  {productStatuses.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="توضیحات"
                multiline
                rows={3}
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>انصراف</Button>
          <Button onClick={handleSaveProduct} variant="contained">
            {selectedProduct ? 'ویرایش' : 'ثبت'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}; 