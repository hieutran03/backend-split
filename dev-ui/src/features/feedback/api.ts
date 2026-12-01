import { ApiError } from '@/shared/api/envelope';
import { http } from '@/shared/api/http';
import type {
  CreateFeedbackBody,
  FeedbackView,
  UpdateFeedbackBody,
} from '@/shared/api/contract';

/** A30–A34: one feedback per user per message. */
export const feedbackApi = {
  /** A32/A33. No feedback yet ⇒ the backend answers 404 `feedback_not_found`; mapped to null. */
  getMine: async (messageId: string): Promise<FeedbackView | null> => {
    try {
      return (await http.get<FeedbackView>(`/messages/${messageId}/feedback`))
        .data;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },

  /** A30. A second create ⇒ 409 `feedback_exists`. */
  create: (messageId: string, body: CreateFeedbackBody) =>
    http.post<FeedbackView>(`/messages/${messageId}/feedback`, { body }),

  /** A34. `comment: null` clears the comment. */
  update: (messageId: string, body: UpdateFeedbackBody) =>
    http.patch<FeedbackView>(`/messages/${messageId}/feedback`, { body }),
};
