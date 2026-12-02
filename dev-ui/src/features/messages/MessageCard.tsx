import { useState, type ReactNode } from 'react';

import { IdChip } from '@/shared/ui/CopyButton';
import { JsonView } from '@/shared/ui/JsonView';
import { RelativeTime } from '@/shared/ui/RelativeTime';
import { MessageParts } from './MessageParts';
import type { ChatMessage, CheckedMessage } from './to-chat-message';

const AVATAR: Record<ChatMessage['role'], string> = {
  user: 'U',
  assistant: 'AI',
  system: 'S',
};

/**
 * One message as a chat bubble: user on the right, assistant on the left. The id
 * copies on click; `{ }` shows the JSON the backend sent; actions come from the page.
 */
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
  const [showJson, setShowJson] = useState(false);
  return (
    <article
      className={`message message-${role}${rejection ? ' rejected' : ''}`}
    >
      <header className="message-head small">
        <span className={`avatar avatar-${role}`} aria-hidden="true">
          {AVATAR[role]}
        </span>
        <span className="role-name">{role}</span>
        <IdChip id={id} />
        <span className="grow" />
        {createdAt && (
          <span className="muted">
            <RelativeTime iso={createdAt} />
          </span>
        )}
        {raw !== undefined && (
          <button
            type="button"
            className={`icon-button json-toggle${showJson ? ' on' : ''}`}
            aria-pressed={showJson}
            title={showJson ? 'Hide the backend JSON' : 'Show the backend JSON'}
            onClick={() => setShowJson(!showJson)}
          >
            {'{ }'}
          </button>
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
      {showJson && raw !== undefined && (
        <JsonView value={raw} label="backend JSON" open />
      )}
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
