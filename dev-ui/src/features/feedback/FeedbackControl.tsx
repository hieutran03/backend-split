import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import type { FeedbackView } from '@/shared/api/contract';
import { queryKeys } from '@/shared/api/query-keys';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { feedbackApi } from './api';

const RATINGS = [1, 2, 3, 4, 5] as const;

/**
 * Rate a message 1–5 with an optional comment. Closed by default: opening it reads my
 * feedback (A32), so a thread of 20 messages does not fire 20 requests. The first
 * star creates (A30), later stars update (A34); the comment is sent along as it is
 * in the box, so changing the stars never wipes a saved comment.
 */
export function FeedbackControl({ messageId }: { messageId: string }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        className="link"
        title="Rate this message (A30–A34)"
        onClick={() => setOpen(true)}
      >
        ☆ Rate
      </button>
    );
  }
  return (
    <FeedbackEditor messageId={messageId} onClose={() => setOpen(false)} />
  );
}

function FeedbackEditor({
  messageId,
  onClose,
}: {
  messageId: string;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const mine = useQuery({
    queryKey: queryKeys.feedback(messageId),
    queryFn: () => feedbackApi.getMine(messageId),
  });
  const save = useMutation({
    mutationFn: (input: {
      rating: number;
      comment: string | null;
      exists: boolean;
    }) =>
      input.exists
        ? feedbackApi.update(messageId, {
            rating: input.rating,
            comment: input.comment,
          })
        : feedbackApi.create(messageId, {
            rating: input.rating,
            comment: input.comment,
          }),
    meta: { action: 'Save feedback' },
    onSuccess: (res) => {
      client.setQueryData(queryKeys.feedback(messageId), res.data);
      // The stored-rows tab shows feedback too.
      void client.invalidateQueries({ queryKey: queryKeys.allMessages });
    },
  });

  if (mine.isLoading) {
    return (
      <span className="feedback-control muted">
        <span className="spinner" /> loading feedback…
      </span>
    );
  }
  if (mine.error) {
    return <ErrorBox error={mine.error} onRetry={() => void mine.refetch()} />;
  }
  return (
    <FeedbackForm
      saved={mine.data ?? null}
      saving={save.isPending}
      onSave={(rating, comment) =>
        save.mutate({ rating, comment, exists: Boolean(mine.data) })
      }
      onClose={onClose}
    />
  );
}

function FeedbackForm({
  saved,
  saving,
  onSave,
  onClose,
}: {
  saved: FeedbackView | null;
  saving: boolean;
  onSave: (rating: number, comment: string | null) => void;
  onClose: () => void;
}) {
  const [comment, setComment] = useState(saved?.comment ?? '');
  const [hover, setHover] = useState(0);
  const shown = hover || saved?.rating || 0;
  const typed = comment.trim() || null;
  const commentChanged = typed !== (saved?.comment ?? null);

  return (
    <span className="feedback-control">
      <span className="stars" onMouseLeave={() => setHover(0)}>
        {RATINGS.map((rating) => (
          <button
            key={rating}
            className={`star${rating <= shown ? ' on' : ''}`}
            aria-label={`Rate ${rating} of 5`}
            aria-pressed={saved?.rating === rating}
            disabled={saving}
            onMouseEnter={() => setHover(rating)}
            onClick={() => onSave(rating, typed)}
          >
            ★
          </button>
        ))}
      </span>
      <input
        className="comment"
        placeholder="comment (optional)"
        aria-label="Feedback comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && saved && commentChanged) {
            onSave(saved.rating, typed);
          }
        }}
      />
      {saved && commentChanged && (
        <button
          className="link"
          disabled={saving}
          onClick={() => onSave(saved.rating, typed)}
        >
          Save comment
        </button>
      )}
      <span className="muted">
        {saving
          ? 'saving…'
          : saved
            ? `saved ${saved.rating}/5 · a new star updates (A34)`
            : commentChanged
              ? 'pick a star to save'
              : 'not rated · first star creates (A30)'}
      </span>
      <button
        className="icon-button"
        aria-label="Close feedback"
        title="Close"
        onClick={onClose}
      >
        ×
      </button>
    </span>
  );
}
