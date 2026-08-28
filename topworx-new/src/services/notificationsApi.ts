// src/services/notificationsApi.ts
// ============================================================================
// Notifications Module API
// TODO: Backend not implemented yet — all calls will 404 until backend is built.
//       Structure matches the new backend spec at /api/v1/notifications/
// ============================================================================

import apiClient from './api';

export type NotificationType = 'info' | 'warning' | 'alert';

export interface Notification {
  id?: number;
  user_id?: number;
  type: NotificationType;
  title: string;
  message: string;
  is_read?: boolean;
  related_module?: string;
  related_id?: number;
  created_at?: string;
}

export interface NotificationPreference {
  id?: number;
  user_id?: number;
  channel: string;       // 'email' | 'in_app' | 'sms'
  event_type: string;
  is_enabled: boolean;
  updated_at?: string;
}

export interface SendNotificationPayload {
  user_id: number;
  type?: NotificationType;
  title: string;
  message: string;
  related_module?: string;
  related_id?: number;
}

const BASE = '/notifications';

export const notificationsApi = {
  // ── Notifications ─────────────────────────────────────────────────────────
  getNotifications: (params?: {
    is_read?: boolean;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<Notification[]>(BASE, { params }),

  markRead: (id: number) =>
    apiClient.post<Notification>(`${BASE}/${id}/read`),

  markAllRead: () =>
    apiClient.post<{ detail: string }>(`${BASE}/read-all`),

  deleteNotification: (id: number) =>
    apiClient.delete(`${BASE}/${id}`),

  // ── Preferences ───────────────────────────────────────────────────────────
  getPreferences: () =>
    apiClient.get<NotificationPreference[]>(`${BASE}/settings`),

  updatePreference: (data: {
    channel: string;
    event_type: string;
    is_enabled: boolean;
  }) =>
    apiClient.put<NotificationPreference>(`${BASE}/settings`, data),

  // ── Admin: send notification ───────────────────────────────────────────────
  sendNotification: (data: SendNotificationPayload) =>
    apiClient.post<Notification>(`${BASE}/send`, data),
};
