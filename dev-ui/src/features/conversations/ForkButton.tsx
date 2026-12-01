import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import type { ForkConversationBody } from '@/shared/api/contract';
import { shortId } from '@/shared/format';
import { toast } from '@/shared/ui/toast-store';
import { useConversationHref, useForkConversation } from './hooks';

interface Outcome {
  readonly status: number;
  readonly childId: string;
  /** Replay only: did the backend hand back the child of the first call? */
  readonly sameChild?: boolean;
}

/**
 * A12a on one assistant message. "Fork here" sends a new `requestId`; "Replay" sends
 * the same body again, which must answer 200 with the SAME child (idempotency). The
 * line next to the buttons says whether it did.
 */
export function ForkButton({
  conversationId,
  messageId,
}: {
  conversationId: string;
  messageId: string;
}) {
  const fork = useForkConversation();
  const navigate = useNavigate();
  const href = useConversationHref();
  const [lastBody, setLastBody] = useState<ForkConversationBody | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  function send(body: ForkConversationBody, replay: boolean) {
    setLastBody(body);
    fork.mutate(
      { sourceId: conversationId, body },
      {
        onSuccess: (res) => {
          const childId = res.data.id;
          setOutcome({
            status: res.status,
            childId,
            sameChild: replay ? childId === outcome?.childId : undefined,
          });
          if (!replay) {
            toast.success(`Forked · ${res.status}`, {
              detail: `New conversation ${shortId(childId)}`,
              action: {
                label: 'Open',
                run: () => void navigate(href(childId)),
              },
            });
          }
        },
      },
    );
  }

  return (
    <span className="fork-button">
      <button
        className="link"
        disabled={fork.isPending}
        title="A12a with a new requestId"
        onClick={() =>
          send({ messageId, requestId: crypto.randomUUID() }, false)
        }
      >
        ⑂ Fork here
      </button>
      {lastBody && (
        <button
          className="link"
          disabled={fork.isPending}
          title="Send the same requestId and body again: expect 200 and the same child"
          onClick={() => send(lastBody, true)}
        >
          ↻ Replay
        </button>
      )}
      {fork.isPending && <span className="spinner" aria-label="Forking" />}
      {outcome && !fork.isPending && (
        <span className="small">
          <code>{outcome.status}</code>{' '}
          {outcome.sameChild === undefined
            ? 'created'
            : outcome.sameChild
              ? 'replayed, same child ✓'
              : ''}
          {outcome.sameChild === false && (
            <span className="warn">replay returned a DIFFERENT child</span>
          )}{' '}
          → <Link to={href(outcome.childId)}>{shortId(outcome.childId)}</Link>
        </span>
      )}
    </span>
  );
}
