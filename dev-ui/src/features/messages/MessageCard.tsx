import type { ReactNode } from 'react';

import { IdChip } from '@/shared/ui/CopyButton';
import { JsonView } from '@/shared/ui/JsonView';
import { RelativeTime } from '@/shared/ui/RelativeTime';
import { MessageParts } from './MessageParts';
import type { ChatMessage, CheckedMessage } from './to-chat-message';

/** One message: role, id (click to copy), time, parts, actions from the page, raw JSON. */
export function MessageCard({
  role,
  createdAt,
  id,
  parts,
  raw,
  rejection,
  actions,
}: {
  role: ChatMessage['role'];
  id: string;
  createdAt?: string;
  parts?: ChatMessage['parts'];
  raw?: unknown;
  rejection?: string;
  actions?: ReactNode;
}) {
  return (
    <article
      className={`message message-${role}${rejection ? ' rejected' : ''}`}
    >
      <header className="message-head small">
        <span className={`role-badge role-${role}`}>{role}</span>
        <IdChip id={id} />
        <span className="grow" />
        {createdAt && (
          <span className="muted">
            <RelativeTime iso={createdAt} />
          </span>
        )}
      </header>
      {rejection && (
        <div className="error-box">
          <div>
            <strong>Rejected by the AI SDK validator (ai@6.0.0)</strong>{' '}
            {rejection}
          </div>
        </div>
      )}
      {parts && <MessageParts parts={parts} />}
      {actions && <footer className="message-actions small">{actions}</footer>}
      {raw !== undefined && <JsonView value={raw} label="backend JSON" />}
    </article>
  );
}

/** Convenience for a checked history item. */
export function CheckedMessageCard({
  item,
  actions,
}: {
  item: CheckedMessage;
  actions?: ReactNode;
}) {
  return (
    <MessageCard
      id={item.raw.id}
      role={item.raw.role}
      createdAt={item.raw.createdAt}
      parts={item.ok ? item.message.parts : undefined}
      rejection={item.ok ? undefined : item.error}
      raw={item.raw}
      actions={actions}
    />
  );
}
