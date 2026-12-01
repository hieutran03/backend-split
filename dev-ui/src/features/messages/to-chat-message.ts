import { safeValidateUIMessages, type UIMessage } from 'ai';

import type { BackendUiMessage } from '@/shared/api/contract';

/** Metadata the dev UI keeps next to the AI SDK fields. */
export interface ChatMessageMetadata {
  /** `metadata` exactly as the backend projected it. */
  readonly backend?: unknown;
  readonly createdAt?: string;
}

/** The message type every screen renders: stored history and live streams alike. */
export type ChatMessage = UIMessage<ChatMessageMetadata>;

export type CheckedMessage =
  | {
      readonly ok: true;
      readonly message: ChatMessage;
      readonly raw: BackendUiMessage;
    }
  | {
      readonly ok: false;
      readonly error: string;
      readonly raw: BackendUiMessage;
    };

/**
 * Runs every projected message through the AI SDK's own validator (`ai@6.0.0`, the
 * version the real frontend's parser tests pin). A message the validator rejects
 * would break `useChat({ messages })` in the real frontend, so it is shown with the
 * reason instead of being hidden. Messages are checked one by one to point at the
 * culprit.
 */
export async function toChatMessages(
  items: readonly BackendUiMessage[],
): Promise<CheckedMessage[]> {
  return Promise.all(
    items.map(async (raw): Promise<CheckedMessage> => {
      const result = await safeValidateUIMessages<UIMessage>({
        messages: [raw],
      });
      if (!result.success) {
        return { ok: false, error: result.error.message, raw };
      }
      const [validated] = result.data;
      if (!validated) return { ok: false, error: 'empty result', raw };
      return {
        ok: true,
        raw,
        message: {
          id: validated.id,
          role: validated.role,
          parts: validated.parts,
          metadata: { backend: raw.metadata, createdAt: raw.createdAt },
        },
      };
    }),
  );
}
