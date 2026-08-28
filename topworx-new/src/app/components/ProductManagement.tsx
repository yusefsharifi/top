import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Button, Dialog,
  DialogTitle, DialogContent, DialogActions, TextField, FormControl,
  InputLabel, Select, MenuItem, Chip, IconButton, Grid, CircularProgress, Alert,
} from '@mui/material';
import { Add, Edit, Delete, Visibility, Search } from '@mui/icons-material';
import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useCategories,
  useSuppliers,
} from '../../api/inventory';
import { Product } from '../../api/inventory/types';

const emptyForm = {
  name: '', code: '', category: '', unit: '',
  minStock: '', maxStock: '',
};

type FormState = typeof emptyForm;

export const ProductManagement: React.FC = () => {
  const [openDialog, setOpenDialog]       = useState(false);
  const [viewMode, setViewMode]           = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [form, setForm]                   = useState<FormState>(emptyForm);
  const [searchTerm, setSearchTerm]       = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const { data: products, isLoading, isError } = useProducts();
  const { data: categories = [] }              = useCategories();
  const { data: suppliers = [] }               = useSuppliers();

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const isMutating =
    createProduct.isLoading || updateProduct.isLoading || deleteProduct.isLoading;

  // --- helpers ---
  const openAdd = () => {
    setSelectedProduct(null);
    setViewMode(false);
    setForm(emptyForm);
    setOpenDialog(true);
  };

  const openEdit = (product: Product) => {
    setSelectedProduct(product);
    setViewMode(false);
    setForm({
      name:     product.name,
      code:     product.code,
      category: product.category,
      unit:     product.unit,
      minStock: String(product.minStock),
      maxStock: String(product.maxStock),
    });
    setOpenDialog(true);
  };

  const openView = (product: Product) => {
    setSelectedProduct(product);
    setViewMode(true);
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setSelectedProduct(null);
    setViewMode(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const payload: Partial<Product> = {
      ...form,
      minStock: Number(form.minStock),
      maxStock: Number(form.maxStock),
    };

    if (selectedProduct) {
      await updateProduct.mutateAsync({ ...payload, id: selectedProduct.id });
    } else {
      await createProduct.mutateAsync(payload);
    }
    handleClose();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('آیا از حذف این محصول مطمئن هستید؟')) {
      deleteProduct.mutate(Number(id));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ok':   return 'success';
      case 'low':  return 'warning';
      case 'over': return 'info';
      default:     return 'default';
    }
  };

  const filtered = (products ?? []).filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = !filterCategory || p.category === filterCategory;
    return matchSearch && matchCat;
  });

  if (isLoading) return <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>;
  if (isError)   return <Alert severity="error">خطا در دریافت محصولات</Alert>;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>مدیریت محصولات</Typography>

      {/* فیلترها */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={5}>
          <TextField
            fullWidth label="جستجو بر اساس نام یا کد" variant="outlined"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ endAdornment: <Search /> }}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <FormControl fullWidth>
            <InputLabel>دسته‌بندی</InputLabel>
            <Select
              value={filterCategory} label="دسته‌بندی"
              onChange={(e) => setFilterCategory(e.target.value as string)}
            >
              <MenuItem value=""><em>همه</em></MenuItem>
              {categories.map((c: any) => (
                <MenuItem key={c.id ?? c} value={c.name ?? c}>{c.name ?? c}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={3} display="flex" alignItems="center" justifyContent="flex-end">
          <Button variant="contained" startIcon={<Add />} onClick={openAdd}>
            افزودن محصول
          </Button>
        </Grid>
      </Grid>

      {/* جدول */}
      <Card>
        <CardContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>نام محصول</TableCell>
                  <TableCell>کد</TableCell>
                  <TableCell>دسته‌بندی</TableCell>
                  <TableCell>واحد</TableCell>
                  <TableCell align="right">حداقل موجودی</TableCell>
                  <TableCell align="right">حداکثر موجودی</TableCell>
                  <TableCell align="right">عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>{product.name}</TableCell>
                    <TableCell>{product.code}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>{product.unit}</TableCell>
                    <TableCell align="right">{product.minStock}</TableCell>
                    <TableCell align="right">{product.maxStock}</TableCell>
                    <TableCell align="right">
                      <IconButton color="info" onClick={() => openView(product)}>
                        <Visibility />
                      </IconButton>
                      <IconButton color="primary" onClick={() => openEdit(product)}>
                        <Edit />
                      </IconButton>
                      <IconButton color="error" onClick={() => handleDelete(product.id)}>
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">محصولی یافت نشد</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* دیالوگ افزودن/ویرایش/مشاهده */}
      <Dialog open={openDialog} onClose={handleClose} fullWidth maxWidth="md">
        <DialogTitle>
          {viewMode ? 'مشاهده محصول' : selectedProduct ? 'ویرایش محصول' : 'افزودن محصول جدید'}
        </DialogTitle>
        <DialogContent>
          {viewMode && selectedProduct ? (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6}><Typography variant="body2" color="text.secondary">نام</Typography><Typography>{selectedProduct.name}</Typography></Grid>
              <Grid item xs={6}><Typography variant="body2" color="text.secondary">کد</Typography><Typography>{selectedProduct.code}</Typography></Grid>
              <Grid item xs={6}><Typography variant="body2" color="text.secondary">دسته‌بندی</Typography><Typography>{selectedProduct.category}</Typography></Grid>
              <Grid item xs={6}><Typography variant="body2" color="text.secondary">واحد</Typography><Typography>{selectedProduct.unit}</Typography></Grid>
              <Grid item xs={6}><Typography variant="body2" color="text.secondary">حداقل موجودی</Typography><Typography>{selectedProduct.minStock}</Typography></Grid>
              <Grid item xs={6}><Typography variant="body2" color="text.secondary">حداکثر موجودی</Typography><Typography>{selectedProduct.maxStock}</Typography></Grid>
            </Grid>
          ) : (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="نام محصول" name="name"
                  value={form.name} onChange={handleChange} margin="dense" />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="کد کالا" name="code"
                  value={form.code} onChange={handleChange} margin="dense" />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="dense">
                  <InputLabel>دسته‌بندی</InputLabel>
                  <Select
                    name="category" value={form.category} label="دسته‌بندی"
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as string }))}
                  >
                    {categories.map((c: any) => (
                      <MenuItem key={c.id ?? c} value={c.name ?? c}>{c.name ?? c}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="واحد" name="unit"
                  value={form.unit} onChange={handleChange} margin="dense" />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="حداقل موجودی" name="minStock" type="number"
                  value={form.minStock} onChange={handleChange} margin="dense" />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="حداکثر موجودی" name="maxStock" type="number"
                  value={form.maxStock} onChange={handleChange} margin="dense" />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>بستن</Button>
          {!viewMode && (
            <Button
              onClick={handleSave} variant="contained"
              disabled={isMutating}
            >
              {isMutating ? <CircularProgress size={20} /> : 'ذخیره'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};
