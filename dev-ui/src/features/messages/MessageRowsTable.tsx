import { Fragment, useState } from 'react';

import {
  isOneOf,
  usePersistentState,
} from '@/shared/hooks/use-persistent-state';
import { IdChip } from '@/shared/ui/CopyButton';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { JsonView } from '@/shared/ui/JsonView';
import { RelativeTime } from '@/shared/ui/RelativeTime';
import { EmptyState, Skeleton } from '@/shared/ui/States';
import type { MessageSort } from './api';
import { useMessageRows } from './hooks';

const PAGE_SIZES = [10, 20, 50, 100] as const;
const SORTS: readonly MessageSort[] = ['-sequence', 'sequence'];

/**
 * The stored rows (A10 without projection, `include=feedback`), one page at a time.
 * The sequence column shows order, and a jump in it is flagged in the row. Click a
 * row to read its full content.
 */
export function MessageRowsTable({
  conversationId,
}: {
  conversationId: string;
}) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = usePersistentState<MessageSort>(
    'rows.sort',
    '-sequence',
    isOneOf(SORTS),
  );
  const [pageSize, setPageSize] = usePersistentState<number>(
    'rows.pageSize',
    20,
    isOneOf<number>(PAGE_SIZES),
  );
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const rows = useMessageRows(conversationId, page, pageSize, sort);
  const meta = rows.data?.meta;
  const items = rows.data?.items ?? [];
  const lastPage = meta?.totalPages ?? 1;

  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section className="rows-view">
      <div className="thread-toolbar small">
        <label className="inline">
          sort
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as MessageSort);
              setPage(1);
            }}
          >
            <option value="-sequence">-sequence (default, newest first)</option>
            <option value="sequence">sequence (oldest first)</option>
          </select>
        </label>
        <label className="inline">
          page size
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
          >
            {PAGE_SIZES.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        <span className="grow" />
        <div className="pager" role="group" aria-label="Pages">
          <button
            disabled={page <= 1}
            onClick={() => setPage(1)}
            title="First page"
          >
            «
          </button>
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            title="Previous page"
          >
            ‹
          </button>
          <span>
            page {meta?.page ?? page}/{meta?.totalPages ?? '?'} ·{' '}
            {meta?.total ?? 0} rows
          </span>
          <button
            disabled={!meta || page >= lastPage}
            onClick={() => setPage(page + 1)}
            title="Next page"
          >
            ›
          </button>
          <button
            disabled={!meta || page >= lastPage}
            onClick={() => setPage(lastPage)}
            title="Last page"
          >
            »
          </button>
        </div>
      </div>

      <div className={`rows-scroll${rows.isPlaceholderData ? ' stale' : ''}`}>
        {rows.isLoading && <Skeleton lines={8} />}
        <ErrorBox error={rows.error} onRetry={() => void rows.refetch()} />
        {meta?.total === 0 && <EmptyState>No stored messages.</EmptyState>}
        {items.length > 0 && (
          <table className="table small rows-table">
            <thead>
              <tr>
                <th>seq</th>
                <th>sender</th>
                <th>id</th>
                <th>content</th>
                <th title="include=feedback">my feedback</th>
                <th>created</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row, index) => {
                const previous = items[index - 1];
                const jump = previous
                  ? Math.abs(row.sequence - previous.sequence)
                  : 1;
                const open = expanded.has(row.id);
                return (
                  <Fragment key={row.id}>
                    <tr
                      className={`clickable${open ? ' open' : ''}`}
                      onClick={() => toggle(row.id)}
                      title={open ? 'Click to collapse' : 'Click to read all'}
                    >
                      <td>
                        {row.sequence}
                        {jump !== 1 && (
                          <span
                            className="warn"
                            title={`Sequence jumps by ${jump} from the row above`}
                          >
                            {' '}
                            ↕{jump}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`role-badge role-${row.sender}`}>
                          {row.sender}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <IdChip id={row.id} />
                      </td>
                      <td className="clip">{row.content}</td>
                      <td>
                        {row.feedback ? `★ ${row.feedback.rating}/5` : '—'}
                      </td>
                      <td>
                        <RelativeTime iso={row.createdAt} />
                      </td>
                    </tr>
                    {open && (
                      <tr className="row-detail">
                        <td colSpan={6}>
                          <div className="part-text">{row.content}</div>
                          {row.feedback?.comment && (
                            <p className="muted">
                              feedback comment: {row.feedback.comment}
                            </p>
                          )}
                          <JsonView value={row} label="row JSON" />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
