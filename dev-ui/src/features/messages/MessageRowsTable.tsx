import { useState } from 'react';

import { formatDateTime, shortId } from '@/shared/format';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import type { MessageSort } from './api';
import { useMessageRows } from './hooks';

/**
 * The stored rows (A10 without projection, `include=feedback`), one page at a time.
 * The sequence column makes gaps and ordering visible.
 */
export function MessageRowsTable({
  conversationId,
}: {
  conversationId: string;
}) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<MessageSort>('-sequence');
  const rows = useMessageRows(conversationId, page, 20, sort);
  const meta = rows.data?.meta;

  return (
    <section className="card">
      <div className="row wrap small">
        <label className="inline">
          sort
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as MessageSort);
              setPage(1);
            }}
          >
            <option value="-sequence">-sequence (default)</option>
            <option value="sequence">sequence</option>
          </select>
        </label>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          ‹
        </button>
        <span>
          page {meta?.page ?? page}/{meta?.totalPages ?? '?'} ·{' '}
          {meta?.total ?? 0} rows
        </span>
        <button
          disabled={!meta || page >= meta.totalPages}
          onClick={() => setPage(page + 1)}
        >
          ›
        </button>
      </div>
      <ErrorBox error={rows.error} />
      <table className="table small">
        <thead>
          <tr>
            <th>seq</th>
            <th>sender</th>
            <th>id</th>
            <th>content</th>
            <th>my feedback</th>
            <th>created</th>
          </tr>
        </thead>
        <tbody>
          {(rows.data?.items ?? []).map((row) => (
            <tr key={row.id}>
              <td>{row.sequence}</td>
              <td>{row.sender}</td>
              <td>
                <code>{shortId(row.id)}</code>
              </td>
              <td className="clip">{row.content}</td>
              <td>{row.feedback ? `${row.feedback.rating}/5` : '—'}</td>
              <td>{formatDateTime(row.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
