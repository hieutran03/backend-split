import { http } from '@/shared/api/http';
import type {
  ConversationListItemView,
  ConversationView,
  CreateConversationBody,
  ForkConversationBody,
  Page,
  UpdateConversationBody,
} from '@/shared/api/contract';

export interface ConversationFilter {
  readonly projectId?: string;
  readonly search?: string;
}

/** A7–A12a. */
export const conversationsApi = {
  /** A9: default sort `-updatedAt`; with `search` the order is by relevance. */
  list: (filter: ConversationFilter, page: number, limit = 20) =>
    http.get<Page<ConversationListItemView>>('/conversations', {
      query: {
        page,
        limit,
        projectId: filter.projectId,
        search: filter.search,
      },
    }),

  get: (conversationId: string) =>
    http.get<ConversationView>(`/conversations/${conversationId}`),

  create: (body: CreateConversationBody) =>
    http.post<ConversationView>('/conversations', { body }),

  update: (conversationId: string, body: UpdateConversationBody) =>
    http.patch<ConversationView>(`/conversations/${conversationId}`, { body }),

  /** A12: soft delete. */
  remove: (conversationId: string) =>
    http.delete<null>(`/conversations/${conversationId}`),

  /** A12a: 201 = new child, 200 = same requestId + body replayed. */
  fork: (conversationId: string, body: ForkConversationBody) =>
    http.post<ConversationView>(`/conversations/${conversationId}/forks`, {
      body,
    }),
};
