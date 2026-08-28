// src/services/documentsApi.ts
// ============================================================================
// Documents Module API — merged from old src/api/documents/ and src/api/document/
// Backend: /api/v1/documents
// ============================================================================

import apiClient from './api';

export interface Document {
  id?: number;
  name: string;
  type?: string;       // pdf, image, word, excel, …
  size?: number;
  url?: string;
  folder_id?: number;
  folder?: string;
  tags?: string[];
  access?: 'public' | 'private' | 'role';
  roles?: string[];
  version?: number;
  related_project_id?: number;
  related_task_id?: number;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface DocumentFolder {
  id?: number;
  name: string;
  parent_id?: number;
  created_at?: string;
}

export interface DocumentVersion {
  id?: number;
  document_id: number;
  version: number;
  url: string;
  uploaded_by?: number;
  uploaded_at?: string;
  notes?: string;
}

export interface DocumentComment {
  id?: number;
  document_id: number;
  author_id?: number;
  body: string;
  created_at?: string;
}

export interface DocumentShare {
  id?: number;
  document_id: number;
  shared_with_user_id?: number;
  shared_with_email?: string;
  permission: 'view' | 'edit';
  expires_at?: string;
}

const BASE = '/documents';

export const documentsApi = {
  // ── Documents CRUD ────────────────────────────────────────────────────────
  getDocuments: (params?: {
    folder_id?: number;
    tags?: string;
    search?: string;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<Document[]>(BASE, { params }),

  getDocument: (id: number) =>
    apiClient.get<Document>(`${BASE}/${id}`),

  updateDocument: (id: number, data: Partial<Document>) =>
    apiClient.put<Document>(`${BASE}/${id}`, data),

  deleteDocument: (id: number) =>
    apiClient.delete(`${BASE}/${id}`),

  // ── Upload ────────────────────────────────────────────────────────────────
  uploadDocument: (formData: FormData) =>
    apiClient.post<Document>(BASE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // ── Download ──────────────────────────────────────────────────────────────
  downloadDocument: (id: number) =>
    apiClient.get(`${BASE}/${id}/download`, { responseType: 'blob' }),

  // ── Folders ───────────────────────────────────────────────────────────────
  getFolders: (parentId?: number) =>
    apiClient.get<DocumentFolder[]>(`${BASE}/folders`, {
      params: parentId !== undefined ? { parent_id: parentId } : undefined,
    }),

  createFolder: (data: Partial<DocumentFolder>) =>
    apiClient.post<DocumentFolder>(`${BASE}/folders`, data),

  updateFolder: (id: number, data: Partial<DocumentFolder>) =>
    apiClient.put<DocumentFolder>(`${BASE}/folders/${id}`, data),

  deleteFolder: (id: number) =>
    apiClient.delete(`${BASE}/folders/${id}`),

  // ── Versions ──────────────────────────────────────────────────────────────
  getVersions: (documentId: number) =>
    apiClient.get<DocumentVersion[]>(`${BASE}/${documentId}/versions`),

  uploadVersion: (documentId: number, formData: FormData) =>
    apiClient.post<DocumentVersion>(`${BASE}/${documentId}/versions`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  restoreVersion: (documentId: number, versionId: number) =>
    apiClient.post(`${BASE}/${documentId}/versions/${versionId}/restore`),

  // ── Comments ──────────────────────────────────────────────────────────────
  getComments: (documentId: number) =>
    apiClient.get<DocumentComment[]>(`${BASE}/${documentId}/comments`),

  addComment: (documentId: number, body: string) =>
    apiClient.post<DocumentComment>(`${BASE}/${documentId}/comments`, { body }),

  deleteComment: (documentId: number, commentId: number) =>
    apiClient.delete(`${BASE}/${documentId}/comments/${commentId}`),

  // ── Sharing ───────────────────────────────────────────────────────────────
  getShares: (documentId: number) =>
    apiClient.get<DocumentShare[]>(`${BASE}/${documentId}/shares`),

  shareDocument: (documentId: number, data: Partial<DocumentShare>) =>
    apiClient.post<DocumentShare>(`${BASE}/${documentId}/shares`, data),

  revokeShare: (documentId: number, shareId: number) =>
    apiClient.delete(`${BASE}/${documentId}/shares/${shareId}`),

  // ── Templates ─────────────────────────────────────────────────────────────
  getTemplates: () =>
    apiClient.get<Document[]>(`${BASE}/templates`),

  createFromTemplate: (templateId: number, data: Partial<Document>) =>
    apiClient.post<Document>(`${BASE}/templates/${templateId}/create`, data),

  // ── Audit Log ─────────────────────────────────────────────────────────────
  getAuditLog: (documentId: number) =>
    apiClient.get(`${BASE}/${documentId}/audit`),
};
