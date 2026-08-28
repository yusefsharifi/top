// src/services/settingsApi.ts
// ============================================================================
// Settings Module API
// TODO: Backend not implemented yet — all calls will 404 until backend is built.
//       Structure matches the new backend spec at /api/v1/settings/
// ============================================================================

import apiClient from './api';

export type SettingCategory = 'system' | 'security' | 'notifications' | 'integrations';
export type SettingDataType = 'string' | 'integer' | 'boolean' | 'json' | 'float';

export interface SystemSetting {
  id?: number;
  category: SettingCategory;
  key: string;
  value?: string;
  data_type?: SettingDataType;
  is_encrypted?: boolean;
  description?: string;
  last_modified_by?: number;
  updated_at?: string;
}

export interface SettingUpdate {
  value?: string;
  description?: string;
}

export interface BackupJob {
  id?: number;
  status: string;
  started_at?: string;
  completed_at?: string;
  file_path?: string;
  error_message?: string;
  triggered_by?: number;
  created_at?: string;
}

const BASE = '/settings';

export const settingsApi = {
  // ── System ────────────────────────────────────────────────────────────────
  getSystemSettings: () =>
    apiClient.get<SystemSetting[]>(`${BASE}/system`),

  updateSystemSettings: (data: Record<string, SettingUpdate>) =>
    apiClient.put<SystemSetting[]>(`${BASE}/system`, data),

  // ── Security ──────────────────────────────────────────────────────────────
  getSecuritySetting: (key: string) =>
    apiClient.get<SystemSetting>(`${BASE}/security/${key}`),

  updateSecuritySetting: (key: string, data: SettingUpdate) =>
    apiClient.put<SystemSetting>(`${BASE}/security/${key}`, data),

  // ── Notifications ─────────────────────────────────────────────────────────
  getNotificationSettings: () =>
    apiClient.get<SystemSetting[]>(`${BASE}/notifications`),

  updateNotificationSettings: (data: Record<string, SettingUpdate>) =>
    apiClient.put<SystemSetting[]>(`${BASE}/notifications`, data),

  // ── Integrations ──────────────────────────────────────────────────────────
  getIntegrations: () =>
    apiClient.get<SystemSetting[]>(`${BASE}/integrations`),

  // ── Backup ────────────────────────────────────────────────────────────────
  triggerBackup: () =>
    apiClient.post<BackupJob>(`${BASE}/backup`),

  getBackupStatus: () =>
    apiClient.get<BackupJob>(`${BASE}/backup/status`),
};
