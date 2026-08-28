// src/app/components/common/PublicRoute.tsx
// ============================================================================
// PublicRoute — روت‌های عمومی (لاگین، فراموشی رمز)
// اگر کاربر قبلاً لاگین کرده، به /dashboard هدایت می‌شود
// ============================================================================

import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const isAuthenticated = (): boolean => {
  const token = localStorage.getItem("access_token");
  return Boolean(token && token.length > 0);
};

export const PublicRoute: React.FC = () => {
  // کاربر لاگین‌کرده نباید صفحه لاگین ببیند
  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
