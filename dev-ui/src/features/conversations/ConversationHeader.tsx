import { useState } from 'react';
import { Link } from 'react-router';

import { shortId } from '@/shared/format';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { JsonView } from '@/shared/ui/JsonView';
import { ProjectPicker, useMoveConversation } from '@/features/projects';
import { useConversation, useConversationMutations } from './hooks';

/** A8 details with A11 edits, PJ6/PJ7 move and A12 delete. */
export function ConversationHeader({
  conversationId,
  onDeleted,
}: {
  conversationId: string;
  onDeleted: () => void;
}) {
  const conversation = useConversation(conversationId);
  const { update, remove } = useConversationMutations();
  const move = useMoveConversation();
  const c = conversation.data;

  if (conversation.error) return <ErrorBox error={conversation.error} />;
  if (!c) return <p className="muted">Loading…</p>;

  return (
    <header className="conversation-header card">
      <div className="row">
        <h2 className="grow">{c.title}</h2>
        <button
          onClick={() => {
            const title = window.prompt('Title', c.title);
            if (title !== null) update.mutate({ id: c.id, body: { title } });
          }}
        >
          Rename
        </button>
        <button
          className="danger"
          onClick={() => {
            if (window.confirm(`Delete "${c.title}"? (soft delete, A12)`)) {
              remove.mutate(c.id, { onSuccess: onDeleted });
            }
          }}
        >
          Delete
        </button>
      </div>

      <div className="row wrap">
        <label className="inline">
          <input
            type="checkbox"
            checked={c.planningModeEnabled}
            onChange={(e) =>
              update.mutate({
                id: c.id,
                body: { planningModeEnabled: e.target.checked },
              })
            }
          />
          planning mode
        </label>
        <span className="muted">plan lifecycle: {c.planLifecycle ?? '—'}</span>
        <label className="inline">
          project
          <ProjectPicker
            value={c.projectId}
            noneLabel="(none)"
            disabled={move.isPending}
            onChange={(to) =>
              move.mutate({ conversationId: c.id, from: c.projectId, to })
            }
          />
        </label>
      </div>

      {c.forkedFromConversationId && (
        <p className="muted small">
          Forked from{' '}
          <Link to={`/c/${c.forkedFromConversationId}`}>
            {shortId(c.forkedFromConversationId)}
          </Link>{' '}
          at message <code>{shortId(c.forkedFromMessageId ?? '')}</code>,
          through sequence {c.forkedThroughSequence}
        </p>
      )}

      <details>
        <summary>
          Persona prompt {c.personaPrompt ? '(set)' : '(empty)'}
        </summary>
        <PersonaEditor
          key={c.updatedAt}
          initial={c.personaPrompt ?? ''}
          onSave={(personaPrompt) =>
            update.mutate({
              id: c.id,
              body: { personaPrompt: personaPrompt || null },
            })
          }
        />
      </details>

      <ErrorBox error={update.error ?? remove.error ?? move.error} />
      <JsonView value={c} label="Conversation JSON (A8)" />
    </header>
  );
}

function PersonaEditor({
  initial,
  onSave,
}: {
  initial: string;
  onSave: (value: string) => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(value);
      }}
    >
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={3}
      />
      <button type="submit">Save persona (empty = clear)</button>
    </form>
  );
}
