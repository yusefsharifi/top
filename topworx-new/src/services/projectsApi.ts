// src/services/projectsApi.ts
// ============================================================================
// Projects Module API - FIXED (Added missing list and create methods)
// ============================================================================

import apiClient from './api';

export type ProjectStatus = 'planning' | 'active' | 'completed' | 'on_hold';
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Project {
  id?: number;
  name: string;
  description?: string;
  status?: ProjectStatus;
  start_date?: string;
  end_date?: string;
  manager_id?: number;
  budget?: number;
  client_id?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}

export interface ProjectTask {
  id?: number;
  project_id: number;
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee_id?: number;
  due_date?: string;
  estimated_hours?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectDashboard {
  total: number;
  planning: number;
  active: number;
  completed: number;
  on_hold: number;
  total_budget: number;
}

const BASE = '/projects';

export const projectsApi = {
  // ── Projects ──────────────────────────────────────────────────────────────
  
  /**
   * List all projects
   * FIXED: Added missing method
   * Backend: GET /api/v1/projects
   */
  listProjects: (params?: {
    status?: ProjectStatus;
    manager_id?: number;
    client_id?: number;
    search?: string;
    offset?: number;
    limit?: number;
  }) =>
    apiClient.get<Project[]>(BASE, { params }),

  /**
   * Get single project
   * Backend: GET /api/v1/projects/{id}
   */
  getProject: (id: number) =>
    apiClient.get<Project>(`${BASE}/${id}`),

  /**
   * Create new project
   * FIXED: Added missing method
   * Backend: POST /api/v1/projects
   */
  createProject: (data: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'created_by'>) =>
    apiClient.post<Project>(BASE, data),

  /**
   * Update project
   * Backend: PUT /api/v1/projects/{id}
   */
  updateProject: (id: number, data: Partial<Project>) =>
    apiClient.put<Project>(`${BASE}/${id}`, data),

  /**
   * Delete project
   * Backend: DELETE /api/v1/projects/{id}
   */
  deleteProject: (id: number) =>
    apiClient.delete(`${BASE}/${id}`),

  /**
   * Get project dashboard stats
   * Backend: GET /api/v1/projects/dashboard
   */
  getDashboard: () =>
    apiClient.get<ProjectDashboard>(`${BASE}/dashboard`),

  // ── Tasks ─────────────────────────────────────────────────────────────────
  
  /**
   * Get tasks for a project
   * Backend: GET /api/v1/projects/{project_id}/tasks
   */
  getProjectTasks: (
    projectId: number,
    params?: { offset?: number; limit?: number }
  ) =>
    apiClient.get<ProjectTask[]>(`${BASE}/${projectId}/tasks`, { params }),

  /**
   * Create task (can be in any project)
   * Backend: POST /api/v1/projects/tasks
   */
  createTask: (data: { project_id: number } & Partial<ProjectTask>) =>
    apiClient.post<ProjectTask>(`${BASE}/tasks`, data),

  /**
   * Update task
   * Backend: PUT /api/v1/projects/tasks/{task_id}
   */
  updateTask: (taskId: number, data: Partial<ProjectTask>) =>
    apiClient.put<ProjectTask>(`${BASE}/tasks/${taskId}`, data),
    
  /**
   * Delete task
   * Backend: DELETE /api/v1/projects/tasks/{task_id}
   */
  deleteTask: (taskId: number) =>
    apiClient.delete(`${BASE}/tasks/${taskId}`),
};