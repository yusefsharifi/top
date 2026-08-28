// src/services/supportApi.ts
// ============================================================================
// Support & Ticketing Module API
// Backend: /api/v1/support (34 endpoints)
// ============================================================================

import apiClient from './api';

// ── Types ────────────────────────────────────────────────────────────────────

export type TicketStatus = 'open' | 'pending' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Ticket {
  id?: number;
  subject: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category_id?: number;
  requester_id?: number;
  assigned_to?: number;
  team_id?: number;
  sla_policy_id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface TicketReply {
  id?: number;
  ticket_id: number;
  content: string;
  is_internal?: boolean;
  author_id?: number;
  created_at?: string;
}

export interface KBArticle {
  id?: number;
  title: string;
  slug?: string;
  content?: string;
  category_id?: number;
  status?: 'draft' | 'published' | 'archived';
  helpful_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface KBCategory {
  id?: number;
  name: string;
  description?: string;
  parent_id?: number;
}

export interface SupportTeam {
  id?: number;
  name: string;
  description?: string;
}

export interface SLAPolicy {
  id?: number;
  name: string;
  response_time_hours?: number;
  resolution_time_hours?: number;
}

export interface CannedResponse {
  id?: number;
  title: string;
  content: string;
  category?: string;
}

export interface SupportDashboard {
  open_tickets: number;
  pending_tickets: number;
  resolved_today: number;
  avg_resolution_hours: number;
  satisfaction_score?: number;
}

export interface SupportMetrics {
  period: string;
  total_tickets: number;
  resolved_tickets: number;
  avg_first_response_hours: number;
  avg_resolution_hours: number;
  satisfaction_score: number;
}

const BASE = '/support';

export const supportApi = {
  // ── Customer Portal: Tickets ──────────────────────────────────────────────
  createTicket: (data: Partial<Ticket>) =>
    apiClient.post<Ticket>(`${BASE}/tickets`, data),

  getMyTickets: (params?: { status?: TicketStatus; offset?: number; limit?: number }) =>
    apiClient.get<Ticket[]>(`${BASE}/tickets`, { params }),

  getTicket: (id: number) =>
    apiClient.get<Ticket>(`${BASE}/tickets/${id}`),

  replyToTicket: (ticketId: number, content: string, isInternal?: boolean) =>
    apiClient.post<TicketReply>(`${BASE}/tickets/${ticketId}/reply`, {
      content,
      is_internal: isInternal ?? false,
    }),

  closeTicket: (ticketId: number) =>
    apiClient.post<Ticket>(`${BASE}/tickets/${ticketId}/close`),

  rateTicket: (ticketId: number, score: number, comment?: string) =>
    apiClient.post(`${BASE}/tickets/${ticketId}/rate`, { score, comment }),

  // ── Agent Interface: Tickets ───────────────────────────────────────────────
  getAllTickets: (params?: {
    status?: TicketStatus;
    priority?: TicketPriority;
    assigned_to?: number;
    team_id?: number;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<Ticket[]>(`${BASE}/tickets/all`, { params }),

  getTicketFull: (ticketId: number) =>
    apiClient.get(`${BASE}/tickets/${ticketId}/full`),

  assignTicket: (ticketId: number, userId: number) =>
    apiClient.post<Ticket>(`${BASE}/tickets/${ticketId}/assign`, { user_id: userId }),

  addInternalComment: (ticketId: number, content: string) =>
    apiClient.post<TicketReply>(`${BASE}/tickets/${ticketId}/comment`, { content }),

  resolveTicket: (ticketId: number, resolution?: string) =>
    apiClient.post<Ticket>(`${BASE}/tickets/${ticketId}/resolve`, { resolution }),

  escalateTicket: (ticketId: number, reason: string) =>
    apiClient.post<Ticket>(`${BASE}/tickets/${ticketId}/escalate`, { reason }),

  reopenTicket: (ticketId: number) =>
    apiClient.post<Ticket>(`${BASE}/tickets/${ticketId}/reopen`),

  // ── Knowledge Base (Customer) ─────────────────────────────────────────────
  getArticles: (params?: { category_id?: number; offset?: number; limit?: number }) =>
    apiClient.get<KBArticle[]>(`${BASE}/kb`, { params }),

  searchArticles: (query: string) =>
    apiClient.get<KBArticle[]>(`${BASE}/kb/search`, { params: { q: query } }),

  suggestArticles: (ticketId: number) =>
    apiClient.get<KBArticle[]>(`${BASE}/kb/suggest`, { params: { ticket_id: ticketId } }),

  getArticle: (slug: string) =>
    apiClient.get<KBArticle>(`${BASE}/kb/${slug}`),

  markArticleHelpful: (articleId: number, helpful: boolean) =>
    apiClient.post(`${BASE}/kb/${articleId}/helpful`, { helpful }),

  getCategories: () =>
    apiClient.get<KBCategory[]>(`${BASE}/kb/categories`),

  // ── Knowledge Base (Admin) ────────────────────────────────────────────────
  createArticle: (data: Partial<KBArticle>) =>
    apiClient.post<KBArticle>(`${BASE}/kb/articles`, data),

  updateArticle: (articleId: number, data: Partial<KBArticle>) =>
    apiClient.put<KBArticle>(`${BASE}/kb/articles/${articleId}`, data),

  // ── Teams ─────────────────────────────────────────────────────────────────
  getTeams: () =>
    apiClient.get<SupportTeam[]>(`${BASE}/teams`),

  createTeam: (data: Partial<SupportTeam>) =>
    apiClient.post<SupportTeam>(`${BASE}/teams`, data),

  addTeamMember: (teamId: number, userId: number) =>
    apiClient.post(`${BASE}/teams/${teamId}/members`, { user_id: userId }),

  // ── SLA ───────────────────────────────────────────────────────────────────
  getSLAPolicies: () =>
    apiClient.get<SLAPolicy[]>(`${BASE}/sla`),

  createSLAPolicy: (data: Partial<SLAPolicy>) =>
    apiClient.post<SLAPolicy>(`${BASE}/sla`, data),

  // ── Canned Responses ──────────────────────────────────────────────────────
  getCannedResponses: () =>
    apiClient.get<CannedResponse[]>(`${BASE}/canned-responses`),

  createCannedResponse: (data: Partial<CannedResponse>) =>
    apiClient.post<CannedResponse>(`${BASE}/canned-responses`, data),

  // ── Routing Rules ─────────────────────────────────────────────────────────
  getRoutingRules: () =>
    apiClient.get(`${BASE}/routing-rules`),

  createRoutingRule: (data: Record<string, unknown>) =>
    apiClient.post(`${BASE}/routing-rules`, data),

  // ── Dashboard & Reports ───────────────────────────────────────────────────
  getDashboard: () =>
    apiClient.get<SupportDashboard>(`${BASE}/dashboard`),

  getPerformanceReport: (params?: { period?: string }) =>
    apiClient.get<SupportMetrics>(`${BASE}/reports/performance`, { params }),

  getSatisfactionReport: (params?: { period?: string }) =>
    apiClient.get(`${BASE}/reports/satisfaction`, { params }),
};
