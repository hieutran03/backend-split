import { useState, type ReactNode } from 'react';

import { ErrorBox } from '@/shared/ui/ErrorBox';
import type { BackendUiMessage } from '@/shared/api/contract';
import type { Capabilities } from './api';
import { CapabilityToggles } from './CapabilityToggles';
import { useThread } from './hooks';
import { CheckedMessageCard } from './MessageCard';

const PAGE_SIZES = [5, 20, 100] as const;

/**
 * Stored history of a conversation as the real frontend would load it (A10
 * `format=ui-message`). Small page sizes make page boundaries easy to inspect.
 * Sending messages needs the W4 chat routes; until then use the Engine stream page.
 */
export function MessageThread({
  conversationId,
  renderActions,
}: {
  conversationId: string;
  /** Extra buttons under a message (feedback, fork…), supplied by the page. */
  renderActions?: (message: BackendUiMessage) => ReactNode;
}) {
  const [capabilities, setCapabilities] = useState<Capabilities>({
    inlineRichResponseV1: true,
    answerVisualsV1: true,
    sourceFiguresV1: true,
  });
  const [pageSize, setPageSize] = useState<number>(20);
  const thread = useThread(conversationId, capabilities, pageSize);
  const { query, meta } = thread;

  return (
    <section className="thread">
      <div className="card thread-toolbar">
        <CapabilityToggles value={capabilities} onChange={setCapabilities} />
        <div className="row wrap small">
          <label className="inline">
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
            <span className="muted">
              loaded {meta.page}/{meta.totalPages} pages ·{' '}
              {thread.checked.length}/{meta.total} messages
            </span>
          )}
          {thread.rejected > 0 && (
            <span className="warn">{thread.rejected} rejected by AI SDK</span>
          )}
          {thread.duplicateIds.length > 0 && (
            <span className="warn">
              duplicate ids across pages: {thread.duplicateIds.join(', ')}
            </span>
          )}
        </div>
      </div>

      {query.hasNextPage && (
        <button
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          Load older messages
        </button>
      )}
      <ErrorBox error={query.error} />
      {query.isLoading && <p className="muted">Loading…</p>}
      {meta?.total === 0 && (
        <p className="muted">
          No messages. Nothing can send one before W4; run{' '}
          <code>pnpm db:seed:showcase</code> for sample conversations.
        </p>
      )}

      {thread.checked.map((item) => (
        <CheckedMessageCard
          key={item.raw.id}
          item={item}
          actions={renderActions?.(item.raw)}
        />
      ))}
      <p className="muted small">
        Sending a message needs the W4 chat routes (A14/A27a). Try the stream on
        the <b>Engine stream</b> page.
      </p>
    </section>
  );
}
