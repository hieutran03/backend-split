import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useLocation } from 'react-router';

import { queryKeys } from '@/shared/api/query-keys';
import type {
  ConversationView,
  CreateConversationBody,
  ForkConversationBody,
  UpdateConversationBody,
} from '@/shared/api/contract';
import { conversationsApi, type ConversationFilter } from './api';

/**
 * A9, page by page (the list asks for page + 1 until `totalPages`). While a new
 * filter loads, the previous list stays on screen (dimmed) instead of blinking empty.
 */
export function useConversationList(filter: ConversationFilter) {
  return useInfiniteQuery({
    queryKey: queryKeys.conversationList(filter),
    queryFn: async ({ pageParam }) =>
      (await conversationsApi.list(filter, pageParam)).data,
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}

export function useConversation(conversationId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.conversation(conversationId ?? ''),
    queryFn: async () => (await conversationsApi.get(conversationId!)).data,
    enabled: Boolean(conversationId),
    retry: false,
  });
}

/** A7 create, A11 update, A12 delete. Errors become toasts (app/wiring.ts). */
export function useConversationMutations() {
  const client = useQueryClient();
  const refreshLists = () =>
    client.invalidateQueries({ queryKey: queryKeys.conversationLists });
  // The PATCH answer is the new state: show it at once, no refetch to wait for.
  const remember = (view: ConversationView) =>
    client.setQueryData(queryKeys.conversation(view.id), view);
  return {
    create: useMutation({
      mutationFn: (body: CreateConversationBody) =>
        conversationsApi.create(body),
      meta: { action: 'Create conversation' },
      onSuccess: (res) => {
        remember(res.data);
        void refreshLists();
      },
    }),
    update: useMutation({
      mutationFn: (input: { id: string; body: UpdateConversationBody }) =>
        conversationsApi.update(input.id, input.body),
      meta: { action: 'Update conversation' },
      onSuccess: (res) => {
        remember(res.data);
        void refreshLists();
      },
    }),
    remove: useMutation({
      mutationFn: (id: string) => conversationsApi.remove(id),
      meta: {
        action: 'Delete conversation',
        successMessage: 'Conversation deleted (soft delete, A12)',
      },
      onSuccess: () => void refreshLists(),
    }),
  };
}

/** A12a. The answer's HTTP status (201 new child / 200 replay) is kept for the screen. */
export function useForkConversation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { sourceId: string; body: ForkConversationBody }) =>
      conversationsApi.fork(input.sourceId, input.body),
    meta: { action: 'Fork conversation' },
    onSuccess: () =>
      void client.invalidateQueries({ queryKey: queryKeys.conversationLists }),
  });
}

/**
 * Link to a conversation (or to none) that keeps the query string, so the list's
 * filters (?project, ?q) and the open tab (?view) survive moving around.
 */
export function useConversationHref() {
  const { search } = useLocation();
  return (conversationId?: string) => ({
    pathname: conversationId ? `/c/${conversationId}` : '/',
    search,
  });
}
