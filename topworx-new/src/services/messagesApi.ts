// src/services/messagesApi.ts
// ============================================================================
// Messages Module API
// TODO: Backend not implemented yet — all calls will 404 until backend is built.
//       Structure matches the new backend spec at /api/v1/messages/
// ============================================================================

import apiClient from './api';

export interface Conversation {
  id?: number;
  title?: string;
  is_group?: boolean;
  participant_ids?: number[];
  last_message_at?: string;
  is_active?: boolean;
  created_by?: number;
  created_at?: string;
}

export interface Message {
  id?: number;
  conversation_id: number;
  sender_id?: number;
  body: string;
  is_read?: boolean;
  created_at?: string;
}

export interface UnreadCount {
  unread_count: number;
}

const BASE = '/messages';

export const messagesApi = {
  // ── Conversations ─────────────────────────────────────────────────────────
  getConversations: (params?: { offset?: number; limit?: number }) =>
    apiClient.get<Conversation[]>(`${BASE}/conversations`, { params }),

  getConversationMessages: (
    conversationId: number,
    params?: { offset?: number; limit?: number }
  ) =>
    apiClient.get<Message[]>(`${BASE}/conversations/${conversationId}`, { params }),

  startConversation: (data: {
    title?: string;
    is_group?: boolean;
    participant_ids: number[];
  }) =>
    apiClient.post<Conversation>(`${BASE}/conversations`, data),

  replyToConversation: (conversationId: number, body: string) =>
    apiClient.post<Message>(`${BASE}/conversations/${conversationId}/reply`, { body }),

  archiveConversation: (conversationId: number) =>
    apiClient.delete(`${BASE}/conversations/${conversationId}`),

  // ── Messages ──────────────────────────────────────────────────────────────
  getUnreadCount: () =>
    apiClient.get<UnreadCount>(`${BASE}/unread-count`),

  markMessageRead: (messageId: number) =>
    apiClient.put<Message>(`${BASE}/${messageId}/read`),
};
