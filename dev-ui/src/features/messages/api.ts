import { http } from '@/shared/api/http';
import type {
  BackendUiMessage,
  MessageView,
  Page,
} from '@/shared/api/contract';

/** Client capability flags of the UIMessage projection (MSG-02, A10/A26). */
export interface Capabilities {
  readonly inlineRichResponseV1: boolean;
  readonly answerVisualsV1: boolean;
  readonly sourceFiguresV1: boolean;
}

export type MessageSort = '-sequence' | 'sequence';

/** A10, A19. Default sort `-sequence`: page 1 holds the newest messages. */
export const messagesApi = {
  /** A10 `format=ui-message`: the AI SDK UIMessage projection. */
  listUi: (
    conversationId: string,
    page: number,
    limit: number,
    capabilities: Capabilities,
  ) =>
    http.get<Page<BackendUiMessage>>(
      `/conversations/${conversationId}/messages`,
      {
        query: {
          page,
          limit,
          format: 'ui-message',
          inlineRichResponseV1: capabilities.inlineRichResponseV1,
          answerVisualsV1: capabilities.answerVisualsV1,
          sourceFiguresV1: capabilities.sourceFiguresV1,
        },
      },
    ),

  /** A10 without projection: stored rows, with my feedback on each. */
  listRows: (
    conversationId: string,
    page: number,
    limit: number,
    sort: MessageSort,
  ) =>
    http.get<Page<MessageView>>(`/conversations/${conversationId}/messages`, {
      query: { page, limit, sort, include: 'feedback' },
    }),
};
