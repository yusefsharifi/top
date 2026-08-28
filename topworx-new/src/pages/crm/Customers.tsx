import React, { useState } from "react";
import {
  Box, Button, Typography, Snackbar, Alert, Paper
} from "@mui/material";
import { CustomerTable } from "../../components/crm/CustomerTable";
import { CustomerForm } from "../../components/crm/CustomerForm";
import { useCustomers } from "../../api/crm/customers";
import AddIcon from "@mui/icons-material/Add";

export const Customers: React.FC = () => {
  const { data, isLoading, refetch } = useCustomers();
  const [openForm, setOpenForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });

  const handleEdit = (customer: any) => {
    setSelected(customer);
    setOpenForm(true);
  };

  const handleAdd = () => {
    setSelected(null);
    setOpenForm(true);
  };

  const handleSaved = (msg: string) => {
    setSnackbar({ open: true, message: msg, severity: "success" });
    setOpenForm(false);
    refetch();
  };

  const handleError = (msg: string) => {
    setSnackbar({ open: true, message: msg, severity: "error" });
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">مدیریت مشتریان</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
          افزودن مشتری جدید
        </Button>
      </Box>
      <CustomerTable
        data={data}
        loading={isLoading}
        onEdit={handleEdit}
        onDelete={refetch}
        onError={handleError}
      />
      <CustomerForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        customer={selected}
        onSaved={handleSaved}
        onError={handleError}
      />
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Paper>
  );
};