// src/services/calendarApi.ts
// ============================================================================
// Calendar Module API
// TODO: Backend not implemented yet — all calls will 404 until backend is built.
//       Structure matches the new backend spec at /api/v1/calendar/
// ============================================================================

import apiClient from './api';

export type EventType = 'meeting' | 'deadline' | 'reminder' | 'other';
export type RelatedModule = 'sales' | 'project' | 'hr' | 'finance' | 'general';

export interface CalendarEvent {
  id?: number;
  title: string;
  description?: string;
  start_time: string;   // ISO datetime
  end_time?: string;
  all_day?: boolean;
  event_type?: EventType;
  related_module?: RelatedModule;
  related_id?: number;
  attendees?: number[];
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface EventTypeItem {
  value: string;
  label: string;
}

const BASE = '/calendar';

export const calendarApi = {
  getEvents: (params?: {
    start_from?: string;   // ISO datetime filter
    start_to?: string;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<CalendarEvent[]>(`${BASE}/events`, { params }),

  getEvent: (id: number) =>
    apiClient.get<CalendarEvent>(`${BASE}/events/${id}`),

  createEvent: (data: Partial<CalendarEvent>) =>
    apiClient.post<CalendarEvent>(`${BASE}/events`, data),

  updateEvent: (id: number, data: Partial<CalendarEvent>) =>
    apiClient.put<CalendarEvent>(`${BASE}/events/${id}`, data),

  deleteEvent: (id: number) =>
    apiClient.delete(`${BASE}/events/${id}`),

  getEventTypes: () =>
    apiClient.get<EventTypeItem[]>(`${BASE}/events/types`),

  sendReminder: (id: number) =>
    apiClient.post(`${BASE}/events/${id}/remind`),
};
