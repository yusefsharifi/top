// src/app/components/common/PrivateRoute.tsx
// ============================================================================
// PrivateRoute — محافظت از روت‌های نیازمند احراز هویت
// اگر توکن معتبر نباشد، کاربر به /login هدایت می‌شود
// ============================================================================

import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

/**
 * بررسی وجود توکن معتبر در localStorage
 * در صورت نیاز می‌توان validation پیشرفته‌تر (JWT decode) اضافه کرد
 */
const isAuthenticated = (): boolean => {
  const token = localStorage.getItem("access_token");
  return Boolean(token && token.length > 0);
};

export const PrivateRoute: React.FC = () => {
  const location = useLocation();

  if (!isAuthenticated()) {
    // ذخیره مسیر فعلی برای redirect بعد از لاگین موفق
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // رندر children (Outlet = روت‌های nested)
  return <Outlet />;
};
