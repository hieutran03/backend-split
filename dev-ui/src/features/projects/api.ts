import { http } from '@/shared/api/http';
import type {
  CreateProjectBody,
  Page,
  ProjectView,
  UpdateProjectBody,
} from '@/shared/api/contract';

export interface Membership {
  readonly conversationId: string;
  readonly projectId: string | null;
}

/** PJ1–PJ7. */
export const projectsApi = {
  list: () =>
    http.get<Page<ProjectView>>('/projects', {
      query: { page: 1, limit: 100, sort: 'name' },
    }),

  create: (body: CreateProjectBody) =>
    http.post<ProjectView>('/projects', { body }),

  update: (projectId: string, body: UpdateProjectBody) =>
    http.patch<ProjectView>(`/projects/${projectId}`, { body }),

  remove: (projectId: string) => http.delete<null>(`/projects/${projectId}`),

  /** PJ6: move a conversation into the project. */
  attach: (projectId: string, conversationId: string) =>
    http.put<Membership>(
      `/projects/${projectId}/conversations/${conversationId}`,
    ),

  /** PJ7: take it out again. */
  detach: (projectId: string, conversationId: string) =>
    http.delete<Membership>(
      `/projects/${projectId}/conversations/${conversationId}`,
    ),
};
