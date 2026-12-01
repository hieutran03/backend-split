import { Fragment, type ReactNode } from 'react';

import type { BackendUiMessage } from '@/shared/api/contract';
import { useOnVisible } from '@/shared/hooks/use-on-visible';
import {
  isOneOf,
  usePersistentState,
} from '@/shared/hooks/use-persistent-state';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { EmptyState, Skeleton } from '@/shared/ui/States';
import type { Capabilities } from './api';
import { CapabilityToggles, isCapabilities } from './CapabilityToggles';
import { useThread } from './hooks';
import { CheckedMessageCard } from './MessageCard';
import { useThreadScroll } from './use-thread-scroll';

const PAGE_SIZES = [5, 20, 100] as const;
const ALL_ON: Capabilities = {
  inlineRichResponseV1: true,
  answerVisualsV1: true,
  sourceFiguresV1: true,
};

/**
 * Stored history of a conversation as the real frontend would load it (A10
 * `format=ui-message`): opens on the newest message, loads older pages as you scroll
 * up, and marks where each page starts. A small page size makes boundaries easy to
 * inspect. Sending needs the W4 chat routes; the page passes a `footer` saying so.
 */
export function MessageThread({
  conversationId,
  renderActions,
  footer,
}: {
  conversationId: string;
  /** Extra buttons under a message (feedback, fork…), supplied by the page. */
  renderActions?: (message: BackendUiMessage) => ReactNode;
  footer?: ReactNode;
}) {
  const [capabilities, setCapabilities] = usePersistentState(
    'thread.capabilities',
    ALL_ON,
    isCapabilities,
  );
  const [pageSize, setPageSize] = usePersistentState<number>(
    'thread.pageSize',
    20,
    isOneOf<number>(PAGE_SIZES),
  );
  const thread = useThread(conversationId, capabilities, pageSize);
  const { query, meta, pages } = thread;
  const { scrollRef, awayFromLatest, jumpToLatest } = useThreadScroll(
    JSON.stringify([conversationId, capabilities, pageSize]),
    pages.length,
  );
  const loadOlder = () => void query.fetchNextPage();
  const topRef = useOnVisible<HTMLDivElement>(loadOlder, {
    enabled: pages.length > 0 && query.hasNextPage && !query.isFetchingNextPage,
    root: scrollRef,
    rootMargin: '150px',
  });
  const remaining = meta ? meta.total - thread.checked.length : 0;

  return (
    <section className="thread">
      <div className="thread-toolbar">
        <CapabilityToggles value={capabilities} onChange={setCapabilities} />
        <label className="inline small">
          page size
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
          >
            {PAGE_SIZES.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        {meta && (
          <span className="muted small">
            {thread.checked.length}/{meta.total} messages · {pages.length}/
            {meta.totalPages} pages
          </span>
        )}
        {thread.rejected > 0 && (
          <span className="warn small">
            {thread.rejected} rejected by the AI SDK
          </span>
        )}
        {thread.duplicateIds.length > 0 && (
          <span className="warn small">
            duplicate ids across pages: {thread.duplicateIds.join(', ')}
          </span>
        )}
      </div>

      <div className="thread-scroll" ref={scrollRef}>
        <div ref={topRef} className="thread-top small">
          {query.hasNextPage ? (
            <button
              className="link"
              disabled={query.isFetchingNextPage}
              onClick={loadOlder}
            >
              {query.isFetchingNextPage
                ? 'Loading older messages…'
                : `Load older messages (${remaining} more)`}
            </button>
          ) : (
            meta &&
            meta.total > 0 && (
              <span className="muted">Beginning of the conversation</span>
            )
          )}
        </div>

        {query.isLoading && <Skeleton lines={6} />}
        <ErrorBox error={query.error} onRetry={() => void query.refetch()} />
        {meta?.total === 0 && (
          <EmptyState>
            No messages yet. Nothing can send one before W4; run{' '}
            <code>pnpm db:seed:showcase</code> for sample conversations.
          </EmptyState>
        )}

        {pages.map((page) => (
          <Fragment key={page.page}>
            {meta && meta.totalPages > 1 && (
              <div className="page-divider" aria-hidden="true">
                <span>page {page.page}</span>
              </div>
            )}
            {page.items.map((item) => (
              <CheckedMessageCard
                key={`${page.page}:${item.raw.id}`}
                item={item}
                actions={renderActions?.(item.raw)}
              />
            ))}
          </Fragment>
        ))}
        {footer}
      </div>

      {awayFromLatest && (
        <button className="jump-latest" onClick={jumpToLatest}>
          ↓ Latest
        </button>
      )}
    </section>
  );
}
