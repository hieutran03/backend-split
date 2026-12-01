import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { queryKeys } from '@/shared/api/query-keys';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { feedbackApi } from './api';

const RATINGS = [1, 2, 3, 4, 5] as const;

/** Rate a message 1–5 with an optional comment: create the first time, update after. */
export function FeedbackControl({ messageId }: { messageId: string }) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const mine = useQuery({
    queryKey: queryKeys.feedback(messageId),
    queryFn: () => feedbackApi.getMine(messageId),
    enabled: open,
  });
  const save = useMutation({
    mutationFn: async (input: { rating: number; comment: string }) => {
      const comment = input.comment.trim() || null;
      return mine.data
        ? feedbackApi.update(messageId, { rating: input.rating, comment })
        : feedbackApi.create(messageId, { rating: input.rating, comment });
    },
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.feedback(messageId) }),
        client.invalidateQueries({ queryKey: queryKeys.allMessages }),
      ]),
  });
  const [comment, setComment] = useState('');

  if (!open) {
    return (
      <button className="link" onClick={() => setOpen(true)}>
        feedback
      </button>
    );
  }

  const current = mine.data?.rating ?? 0;
  return (
    <span className="feedback-control">
      {RATINGS.map((rating) => (
        <button
          key={rating}
          className={`star${rating <= current ? ' on' : ''}`}
          title={`${rating}/5`}
          disabled={save.isPending || mine.isLoading}
          onClick={() => save.mutate({ rating, comment })}
        >
          ★
        </button>
      ))}
      <input
        className="comment"
        placeholder={mine.data?.comment ?? 'comment (optional)'}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <span className="muted">
        {mine.data
          ? `saved ${mine.data.rating}/5 (A34 updates)`
          : 'none yet (A30 creates)'}
      </span>
      <ErrorBox error={mine.error ?? save.error} />
    </span>
  );
}
