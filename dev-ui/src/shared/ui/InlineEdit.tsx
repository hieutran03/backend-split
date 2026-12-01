import { useRef, useState } from 'react';

/**
 * Text that turns into an input when clicked. Enter or leaving the field saves,
 * Esc cancels; an empty or unchanged value saves nothing.
 */
export function InlineEdit({
  value,
  onSave,
  label,
  disabled,
}: {
  value: string;
  onSave: (next: string) => void;
  /** What is edited, for the tooltip and screen readers ("Conversation title"). */
  label: string;
  disabled?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  if (!editing) {
    return (
      <button
        type="button"
        className="inline-edit"
        title={`${label} — click to edit`}
        disabled={disabled}
        onClick={() => setEditing(true)}
      >
        <span className="inline-edit-text">{value}</span>
        <span className="inline-edit-icon" aria-hidden="true">
          ✎
        </span>
      </button>
    );
  }
  return (
    <InlineEditInput
      initial={value}
      label={label}
      onDone={(next) => {
        setEditing(false);
        if (next !== null && next !== value) onSave(next);
      }}
    />
  );
}

function InlineEditInput({
  initial,
  label,
  onDone,
}: {
  initial: string;
  label: string;
  onDone: (next: string | null) => void;
}) {
  const [draft, setDraft] = useState(initial);
  // Enter saves and unmounts the input; a blur may follow. Finish only once.
  const finished = useRef(false);
  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    const trimmed = draft.trim();
    onDone(save && trimmed ? trimmed : null);
  };
  return (
    <input
      className="inline-edit-input"
      aria-label={label}
      autoFocus
      value={draft}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
          e.preventDefault();
          finish(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finish(false);
        }
      }}
    />
  );
}
