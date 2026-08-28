// src/core/auth/authService.ts
import { axiosInstance } from '../api/axiosInstance';
import { AxiosError } from 'axios';

// ── Types ──────────────────────────────────────────────────────────────────

export interface LoginResponse {
  access_token: string;
  refresh_token: string;   // اضافه‌شده از نسخه جدید
  token_type: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

// ── Service ────────────────────────────────────────────────────────────────

export const authService = {
  async login(credentials: { username: string; password: string }): Promise<LoginResponse> {
    const response = await axiosInstance.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },

  async getCurrentUser() {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No token found');
    }
    // endpoint آپدیت شد: /users/me (نسخه جدید)
    const response = await axiosInstance.get('/users/me');
    return response.data;
  },

  async logout(): Promise<void> {
    const token = localStorage.getItem('token');
    if (token) {
      await axiosInstance.post('/auth/logout');
      localStorage.removeItem('token');
    }
  },

  async refreshToken(): Promise<string> {
    try {
      const response = await axiosInstance.post('/auth/refresh');
      return response.data.token;
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      if (axiosError.isAxiosError) {
        const errorMessage = axiosError.response?.data?.message || 'Token refresh failed';
        throw new Error(errorMessage);
      }
      throw error;
    }
  },

  // ── Password Recovery ────────────────────────────────────────────────────

  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    const response = await axiosInstance.post('/auth/password-recovery', data);
    return response.data;
  },

  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    const response = await axiosInstance.post('/auth/reset-password', data);
    return response.data;
  },
};
