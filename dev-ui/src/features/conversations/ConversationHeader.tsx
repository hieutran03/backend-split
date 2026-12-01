import { useState } from 'react';
import { Link } from 'react-router';

import { shortId } from '@/shared/format';
import { useDocumentTitle } from '@/shared/hooks/use-document-title';
import { confirmAction } from '@/shared/ui/confirm-store';
import { IdChip } from '@/shared/ui/CopyButton';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { InlineEdit } from '@/shared/ui/InlineEdit';
import { JsonView } from '@/shared/ui/JsonView';
import { RelativeTime } from '@/shared/ui/RelativeTime';
import { Skeleton } from '@/shared/ui/States';
import { toast } from '@/shared/ui/toast-store';
import {
  ProjectPicker,
  useProjects,
  useMoveConversation,
} from '@/features/projects';
import {
  useConversation,
  useConversationHref,
  useConversationMutations,
} from './hooks';

/**
 * A8 details with A11 edits (click the title to rename), PJ6/PJ7 move and A12
 * delete. Toggles show the new value while the call runs, and roll back if it fails.
 */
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
  const projects = useProjects();
  const href = useConversationHref();
  const c = conversation.data;
  useDocumentTitle(c?.title);

  if (conversation.error) {
    return (
      <header className="conversation-header card">
        <ErrorBox
          error={conversation.error}
          onRetry={() => void conversation.refetch()}
        />
      </header>
    );
  }
  if (!c) {
    return (
      <header className="conversation-header card">
        <Skeleton lines={2} />
      </header>
    );
  }

  // While a call runs, show the value being sent (it snaps back if the call fails).
  const pendingBody = update.isPending ? update.variables?.body : undefined;
  const planning = pendingBody?.planningModeEnabled ?? c.planningModeEnabled;
  const projectId = move.isPending ? (move.variables?.to ?? null) : c.projectId;
  const projectName = (id: string | null) =>
    projects.data?.find((p) => p.id === id)?.name ?? 'project';

  async function deleteConversation() {
    if (!c) return;
    const ok = await confirmAction({
      title: 'Delete this conversation?',
      body: `“${c.title}” disappears from every list (soft delete, A12). The rows stay in the database.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (ok) remove.mutate(c.id, { onSuccess: onDeleted });
  }

  return (
    <header className="conversation-header card">
      <div className="row">
        <h2 className="grow title-line">
          <InlineEdit
            value={c.title}
            label="Conversation title"
            onSave={(title) =>
              update.mutate(
                { id: c.id, body: { title } },
                { onSuccess: () => toast.success('Renamed') },
              )
            }
          />
        </h2>
        <IdChip id={c.id} />
        <button
          className="danger"
          disabled={remove.isPending}
          onClick={() => void deleteConversation()}
        >
          {remove.isPending ? 'Deleting…' : 'Delete'}
        </button>
      </div>

      <div className="row wrap small header-facts">
        <label className="inline" title="A11 planningModeEnabled">
          <input
            type="checkbox"
            checked={planning}
            disabled={update.isPending}
            onChange={(e) =>
              update.mutate({
                id: c.id,
                body: { planningModeEnabled: e.target.checked },
              })
            }
          />
          planning mode
        </label>
        <span className="muted">
          plan lifecycle <code>{c.planLifecycle ?? '—'}</code>
        </span>
        <label className="inline" title="PJ6 attach / PJ7 detach">
          project
          <ProjectPicker
            value={projectId}
            noneLabel="(none)"
            disabled={move.isPending}
            onChange={(to) =>
              move.mutate(
                { conversationId: c.id, from: c.projectId, to },
                {
                  onSuccess: () =>
                    toast.success(
                      to
                        ? `Moved to “${projectName(to)}”`
                        : 'Removed from the project',
                    ),
                },
              )
            }
          />
        </label>
        <span className="muted">
          updated <RelativeTime iso={c.updatedAt} />
        </span>
      </div>

      {c.forkedFromConversationId && (
        <p className="muted small">
          Forked from{' '}
          <Link to={href(c.forkedFromConversationId)}>
            {shortId(c.forkedFromConversationId)}
          </Link>{' '}
          at message <code>{shortId(c.forkedFromMessageId ?? '')}</code>,
          through sequence {c.forkedThroughSequence}
        </p>
      )}

      <details>
        <summary>
          Persona prompt{' '}
          <span className="muted">{c.personaPrompt ? '(set)' : '(empty)'}</span>
        </summary>
        <PersonaEditor
          // Reset the editor only when the saved persona changes, not on a rename.
          key={c.personaPrompt ?? ''}
          saved={c.personaPrompt ?? ''}
          saving={update.isPending}
          onSave={(personaPrompt) =>
            update.mutate(
              { id: c.id, body: { personaPrompt: personaPrompt || null } },
              {
                onSuccess: () =>
                  toast.success(
                    personaPrompt ? 'Persona saved' : 'Persona cleared',
                  ),
              },
            )
          }
        />
      </details>

      <JsonView value={c} label="Conversation JSON (A8)" />
    </header>
  );
}

function PersonaEditor({
  saved,
  saving,
  onSave,
}: {
  saved: string;
  saving: boolean;
  onSave: (value: string) => void;
}) {
  const [value, setValue] = useState(saved);
  const dirty = value !== saved;
  return (
    <form
      className="persona-editor"
      onSubmit={(e) => {
        e.preventDefault();
        if (dirty) onSave(value);
      }}
    >
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            if (dirty) onSave(value);
          }
        }}
        rows={3}
        placeholder="Empty = no persona"
      />
      <div className="row small">
        <button type="submit" className="primary" disabled={!dirty || saving}>
          Save
        </button>
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => setValue(saved)}
        >
          Undo changes
        </button>
        <span className="muted">
          {dirty ? 'Unsaved changes · Ctrl+Enter saves' : 'Saved'}
        </span>
      </div>
    </form>
  );
}
