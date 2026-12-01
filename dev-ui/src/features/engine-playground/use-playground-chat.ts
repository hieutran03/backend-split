import { useChat } from '@ai-sdk/react';
import { useMemo, useState } from 'react';

import type { V3StreamEvent } from '@/shared/api/contract';
import type { ChatMessage } from '@/features/messages';
import { EnginePlaygroundTransport } from './playground-transport';

export type LogEntry =
  | { readonly kind: 'open'; readonly message: string }
  | {
      readonly kind: 'event';
      readonly event: V3StreamEvent;
      readonly elapsedMs: number;
    }
  | {
      readonly kind: 'close';
      readonly elapsedMs: number;
      readonly outcome: string;
    };

/** `useChat` (AI SDK v6) on the Engine playground, plus the raw event log of each turn. */
export function usePlaygroundChat() {
  const [log, setLog] = useState<LogEntry[]>([]);
  const transport = useMemo(
    () =>
      new EnginePlaygroundTransport({
        onOpen: (message) => setLog((l) => [...l, { kind: 'open', message }]),
        onEvent: (event, elapsedMs) =>
          setLog((l) => [...l, { kind: 'event', event, elapsedMs }]),
        onClose: (elapsedMs, outcome) =>
          setLog((l) => [...l, { kind: 'close', elapsedMs, outcome }]),
      }),
    [],
  );
  const chat = useChat<ChatMessage>({ transport });
  return { chat, log, clearLog: () => setLog([]) };
}
