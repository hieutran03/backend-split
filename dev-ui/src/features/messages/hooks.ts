import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/shared/api/query-keys';
import { messagesApi, type Capabilities, type MessageSort } from './api';
import { toChatMessages } from './to-chat-message';

/**
 * A10 `format=ui-message`, newest page first. The thread shows them oldest first;
 * "Load older" fetches the next page. Every page is checked by the AI SDK validator.
 */
export function useThread(
  conversationId: string,
  capabilities: Capabilities,
  pageSize: number,
) {
  const query = useInfiniteQuery({
    queryKey: [
      ...queryKeys.messages(conversationId),
      'ui',
      capabilities,
      pageSize,
    ],
    queryFn: async ({ pageParam }) => {
      const page = (
        await messagesApi.listUi(
          conversationId,
          pageParam,
          pageSize,
          capabilities,
        )
      ).data;
      return { meta: page.meta, checked: await toChatMessages(page.items) };
    },
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined,
  });

  const pages = query.data?.pages ?? [];
  // Pages come newest-first; the thread reads oldest-first.
  const checked = pages.flatMap((page) => page.checked).reverse();
  const seen = new Set<string>();
  const duplicateIds = new Set<string>();
  for (const item of checked) {
    if (seen.has(item.raw.id)) duplicateIds.add(item.raw.id);
    seen.add(item.raw.id);
  }
  return {
    query,
    checked,
    meta: pages.at(-1)?.meta,
    duplicateIds: [...duplicateIds],
    rejected: checked.filter((item) => !item.ok).length,
  };
}

/** A10 stored rows (one page at a time) with `include=feedback`. */
export function useMessageRows(
  conversationId: string,
  page: number,
  pageSize: number,
  sort: MessageSort,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.messages(conversationId),
      'rows',
      page,
      pageSize,
      sort,
    ],
    queryFn: async () =>
      (await messagesApi.listRows(conversationId, page, pageSize, sort)).data,
  });
}
