import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { queryKeys } from '@/shared/api/query-keys';
import type {
  CreateConversationBody,
  ForkConversationBody,
  UpdateConversationBody,
} from '@/shared/api/contract';
import { conversationsApi, type ConversationFilter } from './api';

/** A9, page by page ("Load more" asks for page + 1 until `totalPages`). */
export function useConversationList(filter: ConversationFilter) {
  return useInfiniteQuery({
    queryKey: queryKeys.conversationList(filter),
    queryFn: async ({ pageParam }) =>
      (await conversationsApi.list(filter, pageParam)).data,
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined,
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

export function useConversationMutations() {
  const client = useQueryClient();
  const refresh = () =>
    client.invalidateQueries({ queryKey: queryKeys.conversations });
  return {
    create: useMutation({
      mutationFn: (body: CreateConversationBody) =>
        conversationsApi.create(body),
      onSuccess: refresh,
    }),
    update: useMutation({
      mutationFn: (input: { id: string; body: UpdateConversationBody }) =>
        conversationsApi.update(input.id, input.body),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => conversationsApi.remove(id),
      onSuccess: refresh,
    }),
  };
}

export function useForkConversation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { sourceId: string; body: ForkConversationBody }) =>
      conversationsApi.fork(input.sourceId, input.body),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: queryKeys.conversations }),
  });
}
