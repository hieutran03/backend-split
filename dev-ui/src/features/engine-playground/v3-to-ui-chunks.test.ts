import { readUIMessageStream, validateUIMessages, type UIMessage } from 'ai';
import { describe, expect, it } from 'vitest';

import type { TurnRequestV1 } from '@backend/contracts/engine/internal-api';
import type { V3StreamEvent } from '@backend/contracts/engine/v3-events';
import { MockAiEngineClient } from '@backend/platform/ai-engine/mock/mock-ai-engine.client';
import { v3ToUiChunks } from './v3-to-ui-chunks';

/**
 * The backend's real mock Engine → this projector → the AI SDK's own stream reader
 * (`readUIMessageStream`, ai@6.0.0). If a chunk sequence were wrong (a delta without
 * its start, a tool output without its input…) the SDK would reject it here.
 */
async function playTurn(message: string) {
  const engine = new MockAiEngineClient({ delayMs: 0 });
  const events = engine.startTurn(turn(message));
  const errors: string[] = [];
  const stream = toStream(events).pipeThrough(v3ToUiChunks());
  let last: UIMessage | undefined;
  for await (const snapshot of readUIMessageStream<UIMessage>({
    stream,
    onError: (error) => errors.push(String(error)),
  })) {
    last = snapshot;
  }
  if (!last) throw new Error('no message produced');
  await validateUIMessages({ messages: [last] });
  return { message: last, errors, types: last.parts.map((p) => p.type) };
}

describe('v3ToUiChunks with the backend mock Engine', () => {
  it('plain answer ⇒ one finished text part', async () => {
    const { message, errors } = await playTurn('hello');
    expect(errors).toEqual([]);
    const text = message.parts.find((p) => p.type === 'text');
    expect(text && 'text' in text && text.text.length).toBeGreaterThan(0);
    expect(text && 'state' in text && text.state).toBe('done');
  });

  it('[mock:tool] ⇒ a dynamic tool part with its output', async () => {
    const { message } = await playTurn('weather [mock:tool]');
    const tool = message.parts.find((p) => p.type === 'dynamic-tool');
    expect(tool && 'state' in tool && tool.state).toBe('output-available');
  });

  it.each([
    ['[mock:reasoning]', 'reasoning'],
    ['[mock:sources]', 'source-url'],
    ['[mock:subagent]', 'data-subagent'],
    ['[mock:interrupt]', 'data-interrupt'],
    ['[mock:continuation]', 'data-continuation'],
  ])('%s ⇒ a %s part', async (marker, partType) => {
    const { types } = await playTurn(`ask ${marker}`);
    expect(types).toContain(partType);
  });

  it('[mock:error] ⇒ data-stream-error part and an SDK error', async () => {
    const { types, errors } = await playTurn('boom [mock:error]');
    expect(types).toContain('data-stream-error');
    expect(errors).toHaveLength(1);
  });

  it('[mock:disconnect] (no terminal event) ⇒ stream_incomplete', async () => {
    const { message, errors } = await playTurn('bye [mock:disconnect]');
    const failure = message.parts.find((p) => p.type === 'data-stream-error');
    expect(failure && 'data' in failure && failure.data).toMatchObject({
      code: 'stream_incomplete',
    });
    expect(errors).toHaveLength(1);
  });

  it('[mock:todo] ⇒ the todo updates ride on the finish metadata', async () => {
    const { message } = await playTurn('plan [mock:todo]');
    expect(message.metadata).toMatchObject({ status: 'completed' });
    expect(
      (message.metadata as { todoUpdates: unknown[] }).todoUpdates.length,
    ).toBeGreaterThan(0);
  });
});

function toStream(events: AsyncIterable<V3StreamEvent>) {
  return new ReadableStream<V3StreamEvent>({
    async start(controller) {
      for await (const event of events) controller.enqueue(event);
      controller.close();
    },
  });
}

function turn(message: string): TurnRequestV1 {
  return {
    generationId: 'gen-1',
    generationVersion: 1,
    executionEpoch: 1,
    conversationId: 'conv-1',
    userId: 'user-1',
    userMessageId: 'um-1',
    assistantMessageId: 'am-1',
    checkpointThreadId: 'routing-v2:conv-1:um-1',
    message,
    persona: null,
    attachments: [],
    modelRequest: null,
    modelRuntime: { agents: {} },
    history: { throughSequence: 0 },
    documents: [],
    projectId: null,
    projectInstructions: null,
    planning: { planningModeEnabled: false, planLifecycle: null, tasks: [] },
    customAgents: {},
    hitlPolicy: { clientRules: {} },
    deviceId: null,
    deviceSessionId: null,
    inlineRichResponseV1: true,
    answerVisualsV1: false,
    sourceFiguresV1: false,
  };
}
