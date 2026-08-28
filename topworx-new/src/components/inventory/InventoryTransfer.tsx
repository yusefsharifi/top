import React, { useState } from "react";
import { Box, Button, TextField, MenuItem, Select, InputLabel, FormControl, Grid } from "@mui/material";

export const InventoryTransfer: React.FC<{
  products: { id: string; name: string }[];
  warehouses: { id: string; name: string }[];
  onSubmit: (data: any) => void;
}> = ({ products, warehouses, onSubmit }) => {
  const [product, setProduct] = useState("");
  const [fromWarehouse, setFromWarehouse] = useState("");
  const [toWarehouse, setToWarehouse] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [description, setDescription] = useState("");

  return (
    <Box mb={2}>
      <Grid container spacing={2}>
        <Grid item xs={3}>
          <FormControl fullWidth>
            <InputLabel>کالا</InputLabel>
            <Select value={product} onChange={e => setProduct(e.target.value)} label="کالا">
              {products.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={2}>
          <FormControl fullWidth>
            <InputLabel>از انبار</InputLabel>
            <Select value={fromWarehouse} onChange={e => setFromWarehouse(e.target.value)} label="از انبار">
              {warehouses.map(w => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={2}>
          <FormControl fullWidth>
            <InputLabel>به انبار</InputLabel>
            <Select value={toWarehouse} onChange={e => setToWarehouse(e.target.value)} label="به انبار">
              {warehouses.map(w => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={2}>
          <TextField label="مقدار" type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} fullWidth />
        </Grid>
        <Grid item xs={3}>
          <TextField label="توضیحات" value={description} onChange={e => setDescription(e.target.value)} fullWidth />
        </Grid>
        <Grid item xs={12}>
          <Button
            variant="contained"
            onClick={() => onSubmit({ product, fromWarehouse, toWarehouse, quantity, description })}
            disabled={!product || !fromWarehouse || !toWarehouse || !quantity}
          >
            ثبت انتقال
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};