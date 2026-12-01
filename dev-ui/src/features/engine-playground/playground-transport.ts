import type { ChatTransport, UIMessageChunk } from 'ai';

import type { V3StreamEvent } from '@/shared/api/contract';
import { http } from '@/shared/api/http';
import { ndjsonStream } from '@/shared/api/ndjson';
import type { ChatMessage } from '@/features/messages';
import { v3ToUiChunks } from './v3-to-ui-chunks';

/** What the transport reports about the raw stream, for the event log. */
export interface StreamTap {
  onOpen(message: string): void;
  onEvent(event: V3StreamEvent, elapsedMs: number): void;
  onClose(elapsedMs: number, outcome: string): void;
}

/**
 * `useChat` transport for the dev route `POST /dev/engine/turns` (mock or real
 * Engine, persists nothing). It is the only piece that changes in W4: the chat page
 * will then use `new DefaultChatTransport({ api: …/conversations/{id}/chat })` and
 * the backend's own AI SDK projection.
 */
export class EnginePlaygroundTransport implements ChatTransport<ChatMessage> {
  public constructor(private readonly tap: StreamTap) {}

  public async sendMessages(options: {
    messages: ChatMessage[];
    abortSignal: AbortSignal | undefined;
  }): Promise<ReadableStream<UIMessageChunk>> {
    const last = options.messages.at(-1);
    const message = (last?.parts ?? [])
      .map((part) => (part.type === 'text' ? part.text : ''))
      .join('');
    const startedAt = performance.now();
    const elapsed = () => Math.round(performance.now() - startedAt);

    this.tap.onOpen(message);
    const response = await http.stream('POST', '/dev/engine/turns', {
      body: { message },
      signal: options.abortSignal,
    });
    if (!response.body) throw new Error('response without a body');

    const tap = this.tap;
    return ndjsonStream<V3StreamEvent>(response.body)
      .pipeThrough(
        new TransformStream<V3StreamEvent, V3StreamEvent>({
          transform(event, controller) {
            tap.onEvent(event, elapsed());
            controller.enqueue(event);
          },
          flush() {
            tap.onClose(elapsed(), 'stream closed');
          },
        }),
      )
      .pipeThrough(v3ToUiChunks());
  }

  public reconnectToStream(): Promise<ReadableStream<UIMessageChunk> | null> {
    // The dev route keeps nothing to resume.
    return Promise.resolve(null);
  }
}
