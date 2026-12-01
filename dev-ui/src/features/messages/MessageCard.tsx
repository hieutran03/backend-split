import type { ReactNode } from 'react';

import { formatDateTime, shortId } from '@/shared/format';
import { JsonView } from '@/shared/ui/JsonView';
import { MessageParts } from './MessageParts';
import type { ChatMessage, CheckedMessage } from './to-chat-message';

/** One message: role, time, parts, actions from the page, and the raw JSON. */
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
      <header className="row small muted">
        <b className="grow">
          {role} <code>{shortId(id)}</code>
        </b>
        {createdAt && <span>{formatDateTime(createdAt)}</span>}
      </header>
      {rejection && (
        <div className="error-box">
          Rejected by the AI SDK validator (ai@6.0.0): {rejection}
        </div>
      )}
      {parts && <MessageParts parts={parts} />}
      {actions && <footer className="row wrap small">{actions}</footer>}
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
