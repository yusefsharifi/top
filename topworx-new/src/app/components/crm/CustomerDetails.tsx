import React from "react";
import { Drawer, Box, Typography, Divider, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Customer } from "./CustomerForm";

interface CustomerDetailsProps {
  open: boolean;
  onClose: () => void;
  customer: Customer | null;
}

export const CustomerDetails: React.FC<CustomerDetailsProps> = ({ open, onClose, customer }) => {
  if (!customer) return null;
  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 350, p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6">جزئیات مشتری</Typography>
          <IconButton onClick={onClose}><CloseIcon /></IconButton>
        </Box>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle2">نام:</Typography>
        <Typography sx={{ mb: 1 }}>{customer.name}</Typography>
        <Typography variant="subtitle2">ایمیل:</Typography>
        <Typography sx={{ mb: 1 }}>{customer.email}</Typography>
        <Typography variant="subtitle2">تلفن:</Typography>
        <Typography sx={{ mb: 1 }}>{customer.phone}</Typography>
        <Typography variant="subtitle2">شرکت:</Typography>
        <Typography sx={{ mb: 1 }}>{customer.company}</Typography>
        <Typography variant="subtitle2">وضعیت:</Typography>
        <Typography sx={{ mb: 1 }}>{customer.status === "Active" ? "فعال" : "غیرفعال"}</Typography>
      </Box>
    </Drawer>
  );
}; 