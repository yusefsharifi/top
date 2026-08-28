import React, { useState } from "react";
import { Box, Button, TextField, MenuItem, Select, InputLabel, FormControl, Grid } from "@mui/material";

export const InventoryMovement: React.FC<{
  products: { id: string; name: string }[];
  warehouses: { id: string; name: string }[];
  onSubmit: (data: any) => void;
}> = ({ products, warehouses, onSubmit }) => {
  const [type, setType] = useState<"in" | "out">("in");
  const [product, setProduct] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [description, setDescription] = useState("");

  return (
    <Box mb={2}>
      <Grid container spacing={2}>
        <Grid item xs={2}>
          <FormControl fullWidth>
            <InputLabel>نوع</InputLabel>
            <Select value={type} onChange={e => setType(e.target.value as any)} label="نوع">
              <MenuItem value="in">ورود</MenuItem>
              <MenuItem value="out">خروج</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={3}>
          <FormControl fullWidth>
            <InputLabel>کالا</InputLabel>
            <Select value={product} onChange={e => setProduct(e.target.value)} label="کالا">
              {products.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={3}>
          <FormControl fullWidth>
            <InputLabel>انبار</InputLabel>
            <Select value={warehouse} onChange={e => setWarehouse(e.target.value)} label="انبار">
              {warehouses.map(w => <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={2}>
          <TextField label="مقدار" type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} fullWidth />
        </Grid>
        <Grid item xs={2}>
          <TextField label="توضیحات" value={description} onChange={e => setDescription(e.target.value)} fullWidth />
        </Grid>
        <Grid item xs={12}>
          <Button
            variant="contained"
            onClick={() => onSubmit({ type, product, warehouse, quantity, description })}
            disabled={!product || !warehouse || !quantity}
          >
            ثبت
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};