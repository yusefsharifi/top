import React, { useState } from "react";
import { Box, TextField, Button, Typography } from "@mui/material";

export const PayrollFormulaBuilder: React.FC<{ onSave: (formula: string) => void; defaultValue?: string }> = ({ onSave, defaultValue }) => {
  const [formula, setFormula] = useState(defaultValue || "base + bonus - tax - insurance");

  return (
    <Box mb={2}>
      <Typography variant="subtitle1" mb={1}>فرمول محاسبه حقوق (مثال: base + bonus - tax - insurance)</Typography>
      <TextField
        fullWidth
        value={formula}
        onChange={e => setFormula(e.target.value)}
        placeholder="فرمول را وارد کنید"
      />
      <Button variant="contained" sx={{ mt: 1 }} onClick={() => onSave(formula)}>ذخیره فرمول</Button>
    </Box>
  );
};