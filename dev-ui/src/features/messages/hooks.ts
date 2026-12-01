import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';

import { queryKeys } from '@/shared/api/query-keys';
import { messagesApi, type Capabilities, type MessageSort } from './api';
import { toChatMessages, type CheckedMessage } from './to-chat-message';

/** One page of the thread as shown: oldest message first. */
export interface ThreadPage {
  /** Page number as the backend counts it (1 = newest messages). */
  readonly page: number;
  readonly items: readonly CheckedMessage[];
}

/**
 * A10 `format=ui-message`, newest page first. The thread shows them oldest first and
 * keeps the page boundaries, so a gap or a duplicate between two pages is visible.
 * Every page is checked by the AI SDK validator.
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

  const loaded = query.data?.pages ?? [];
  // Pages come newest-first; the thread reads oldest-first.
  const pages: ThreadPage[] = loaded
    .map((page) => ({
      page: page.meta.page,
      items: [...page.checked].reverse(),
    }))
    .reverse();
  const checked = pages.flatMap((page) => page.items);
  const seen = new Set<string>();
  const duplicateIds = new Set<string>();
  for (const item of checked) {
    if (seen.has(item.raw.id)) duplicateIds.add(item.raw.id);
    seen.add(item.raw.id);
  }
  return {
    query,
    pages,
    checked,
    meta: loaded.at(-1)?.meta,
    duplicateIds: [...duplicateIds],
    rejected: checked.filter((item) => !item.ok).length,
  };
}

/**
 * A10 stored rows (one page at a time) with `include=feedback`. The previous page
 * stays on screen while the next one loads, so the table does not jump.
 */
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
    placeholderData: keepPreviousData,
  });
}
