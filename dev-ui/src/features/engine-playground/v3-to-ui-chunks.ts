import type { UIMessageChunk } from 'ai';

import type { V3StreamEvent } from '@/shared/api/contract';

/**
 * TEMPORARY projector: AI Engine V3 events → AI SDK v6 UI message chunks, done in the
 * browser so `useChat` can play the dev route `POST /dev/engine/turns` today.
 *
 * In W4 the backend does this itself (GEN-06, route A27a `/conversations/{id}/chat`)
 * and the dev UI switches to the SDK's `DefaultChatTransport`; this file then goes
 * away. It is NOT the GEN-06 specification: chunk names follow the Python projector
 * (app/services/event_streaming/ai_sdk_v6.py), payloads are simplified, and every
 * data part is kept in the message (Python marks some transient) so it can be seen.
 */
export function v3ToUiChunks(): TransformStream<V3StreamEvent, UIMessageChunk> {
  let started = false;
  let terminated = false;
  const openText = new Set<string>();
  const openReasoning = new Set<string>();

  const closeBlocks = (
    controller: TransformStreamDefaultController<UIMessageChunk>,
  ) => {
    for (const id of openReasoning)
      controller.enqueue({ type: 'reasoning-end', id });
    for (const id of openText) controller.enqueue({ type: 'text-end', id });
    openReasoning.clear();
    openText.clear();
  };

  const finish = (
    controller: TransformStreamDefaultController<UIMessageChunk>,
    finishReason: 'stop' | 'other' | 'error',
    messageMetadata?: unknown,
  ) => {
    closeBlocks(controller);
    controller.enqueue({ type: 'finish-step' });
    controller.enqueue({ type: 'finish', finishReason, messageMetadata });
  };

  return new TransformStream<V3StreamEvent, UIMessageChunk>({
    transform(event, controller) {
      if (!started) {
        started = true;
        controller.enqueue({ type: 'start' });
        controller.enqueue({ type: 'start-step' });
      }
      switch (event.type) {
        case 'run_start':
        case 'heartbeat':
          return; // visible in the event log only
        case 'agent_selected':
          controller.enqueue({
            type: 'data-agent-selected',
            data: { agent: event.data.agentName ?? event.data.agentId },
          });
          return;
        case 'message_delta': {
          const id = event.data.messageId;
          if (!openText.has(id)) {
            openText.add(id);
            controller.enqueue({ type: 'text-start', id });
          }
          controller.enqueue({
            type: 'text-delta',
            id,
            delta: event.data.delta,
          });
          return;
        }
        case 'reasoning_delta': {
          const id = `reasoning-${event.data.messageId}`;
          if (!openReasoning.has(id)) {
            openReasoning.add(id);
            controller.enqueue({ type: 'reasoning-start', id });
          }
          controller.enqueue({
            type: 'reasoning-delta',
            id,
            delta: event.data.delta,
          });
          return;
        }
        case 'tool_execution_start':
          controller.enqueue({
            type: 'tool-input-available',
            toolCallId: event.data.toolCallId,
            toolName: event.data.toolName,
            input: event.data.input,
            dynamic: true,
          });
          return;
        case 'tool_execution_end':
          controller.enqueue(
            event.data.status === 'ok'
              ? {
                  type: 'tool-output-available',
                  toolCallId: event.data.toolCallId,
                  output: event.data.output ?? null,
                  dynamic: true,
                }
              : {
                  type: 'tool-output-error',
                  toolCallId: event.data.toolCallId,
                  errorText: event.data.errorMessage ?? 'tool failed',
                  dynamic: true,
                },
          );
          return;
        case 'subagent_start':
        case 'subagent_end':
          controller.enqueue({
            type: 'data-subagent',
            data: { event: event.type, ...event.data },
          });
          return;
        case 'sources':
          for (const source of event.data.sources) {
            controller.enqueue(
              source.url
                ? {
                    type: 'source-url',
                    sourceId: source.id,
                    url: source.url,
                    title: source.title,
                  }
                : {
                    type: 'source-document',
                    sourceId: source.id,
                    mediaType: 'application/octet-stream',
                    title: source.title,
                  },
            );
          }
          return;
        case 'rich_items':
          controller.enqueue({ type: 'data-rich-items', data: event.data });
          return;
        case 'complete':
          terminated = true;
          finish(controller, 'stop', {
            status: event.data.status,
            suggestions: event.data.suggestions,
            todoUpdates: event.data.todoUpdates,
            generatedMedia: event.data.generatedMedia,
            usage: event.data.usage,
          });
          return;
        case 'interrupt':
          terminated = true;
          closeBlocks(controller);
          controller.enqueue({
            type: 'data-interrupt',
            data: {
              interruptId: event.data.interruptId,
              threadId: event.data.threadId,
              actionRequests: event.data.actionRequests,
              expiresInSeconds: event.data.expiresInSeconds,
            },
          });
          finish(controller, 'other');
          return;
        case 'continuation_available':
          terminated = true;
          closeBlocks(controller);
          controller.enqueue({ type: 'data-continuation', data: event.data });
          finish(controller, 'other');
          return;
        case 'error':
          terminated = true;
          closeBlocks(controller);
          controller.enqueue({
            type: 'data-stream-error',
            data: {
              code: event.data.code,
              message: event.data.message,
              retryable: event.data.retryable,
            },
          });
          controller.enqueue({ type: 'error', errorText: event.data.message });
          return;
      }
    },
    flush(controller) {
      if (terminated) return;
      // The Engine stream ended without a terminal event ([mock:disconnect]).
      closeBlocks(controller);
      controller.enqueue({
        type: 'data-stream-error',
        data: { code: 'stream_incomplete', message: 'no terminal event' },
      });
      controller.enqueue({ type: 'error', errorText: 'stream_incomplete' });
    },
  });
}
