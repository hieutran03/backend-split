import { useState } from 'react';
import { Link } from 'react-router';

import type { ForkConversationBody } from '@/shared/api/contract';
import { shortId } from '@/shared/format';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { useForkConversation } from './hooks';

/**
 * A12a on one assistant message. "Fork" sends a new `requestId`; "Replay" sends the
 * same body again, which must answer 200 with the SAME child (idempotency).
 */
export function ForkButton({
  conversationId,
  messageId,
}: {
  conversationId: string;
  messageId: string;
}) {
  const fork = useForkConversation();
  const [lastBody, setLastBody] = useState<ForkConversationBody | null>(null);
  const [outcome, setOutcome] = useState<{
    status: number;
    childId: string;
  } | null>(null);

  function send(body: ForkConversationBody) {
    setLastBody(body);
    fork.mutate(
      { sourceId: conversationId, body },
      {
        onSuccess: (res) =>
          setOutcome({ status: res.status, childId: res.data.id }),
      },
    );
  }

  return (
    <span className="fork-button">
      <button
        className="link"
        disabled={fork.isPending}
        onClick={() => send({ messageId, requestId: crypto.randomUUID() })}
      >
        fork here
      </button>
      {lastBody && (
        <button
          className="link"
          disabled={fork.isPending}
          onClick={() => send(lastBody)}
        >
          replay
        </button>
      )}
      {outcome && (
        <span className="small">
          {outcome.status === 201
            ? '201 created'
            : `${outcome.status} replayed`}{' '}
          → <Link to={`/c/${outcome.childId}`}>{shortId(outcome.childId)}</Link>
        </span>
      )}
      <ErrorBox error={fork.error} />
    </span>
  );
}
