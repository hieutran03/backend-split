import { useChat } from '@ai-sdk/react';
import { useMemo, useState } from 'react';

import type { ChatMessage } from '@/features/messages';
import type { LogEntry } from './event-log-model';
import { EnginePlaygroundTransport } from './playground-transport';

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
  const chat = useChat<ChatMessage>({
    transport,
    // A clean end is logged by the transport; these catch the other endings.
    onFinish: ({ isAbort, isDisconnect, isError }) => {
      if (isAbort) transport.endTurn('stopped by the client');
      else if (isDisconnect) transport.endTurn('network error');
      else if (isError) transport.endTurn('ended with an error');
    },
    onError: (error) => transport.endTurn(`error: ${error.message}`),
  });
  return { chat, log, clearLog: () => setLog([]) };
}
