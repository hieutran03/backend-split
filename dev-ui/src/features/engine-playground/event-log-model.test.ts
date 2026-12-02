import { describe, expect, it } from 'vitest';

import type { V3StreamEvent } from '@/shared/api/contract';
import {
  annotate,
  eventTone,
  isNoise,
  TERMINAL_TYPES,
  type LogEntry,
} from './event-log-model';

const event = (type: string, elapsedMs: number): LogEntry => ({
  kind: 'event',
  event: { type, seq: 0, data: {} } as unknown as V3StreamEvent,
  elapsedMs,
});

describe('annotate', () => {
  it('gives each event its gap and the closing line the turn stats', () => {
    const rows = annotate([
      { kind: 'open', message: 'hi' },
      event('run_start', 40),
      event('message_delta', 90),
      event('complete', 1500),
      { kind: 'close', elapsedMs: 1501, outcome: 'stream closed' },
    ]);
    expect(rows.map((r) => (r.kind === 'event' ? r.gapMs : null))).toEqual([
      null,
      40,
      50,
      1410,
      null,
    ]);
    const close = rows.at(-1);
    expect(close?.kind === 'close' && close.stats).toEqual({
      events: 3,
      maxGapMs: 1410,
      lastType: 'complete',
    });
  });

  it('starts over at every turn', () => {
    const rows = annotate([
      { kind: 'open', message: 'one' },
      event('run_start', 500),
      { kind: 'close', elapsedMs: 501, outcome: 'stream closed' },
      { kind: 'open', message: 'two' },
      event('run_start', 20),
      { kind: 'close', elapsedMs: 21, outcome: 'stream closed' },
    ]);
    const second = rows[4];
    expect(second?.kind === 'event' && second.gapMs).toBe(20);
    const close = rows[5];
    expect(close?.kind === 'close' && close.stats.events).toBe(1);
  });
});

describe('isNoise', () => {
  it('hides only what was asked', () => {
    expect(isNoise('heartbeat', ['heartbeat'])).toBe(true);
    expect(isNoise('message_delta', ['heartbeat'])).toBe(false);
    expect(isNoise('reasoning_delta', ['deltas'])).toBe(true);
    expect(isNoise('complete', ['heartbeat', 'deltas'])).toBe(false);
  });
});

describe('eventTone', () => {
  it('gives every terminal event a tone of its own family', () => {
    expect([...TERMINAL_TYPES].map(eventTone)).toEqual([
      'good',
      'warn',
      'warn',
      'bad',
    ]);
  });

  it('groups tools with subagents and leaves unknown types neutral', () => {
    expect(eventTone('subagent_start')).toBe('tool');
    expect(eventTone('sources')).toBe('source');
    expect(eventTone('something_new')).toBe('meta');
  });
});
