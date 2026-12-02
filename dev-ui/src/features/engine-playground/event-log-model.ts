import type { V3StreamEvent } from '@/shared/api/contract';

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

export interface TurnStats {
  readonly events: number;
  readonly maxGapMs: number;
  /** Type of the last event: a terminal one (complete, error…) or not. */
  readonly lastType: string | null;
}

export type AnnotatedEntry =
  | { readonly kind: 'open'; readonly entry: LogEntry & { kind: 'open' } }
  | {
      readonly kind: 'event';
      readonly entry: LogEntry & { kind: 'event' };
      /** ms since the previous event of the same turn (first event: since the request). */
      readonly gapMs: number;
    }
  | {
      readonly kind: 'close';
      readonly entry: LogEntry & { kind: 'close' };
      readonly stats: TurnStats;
    };

/** Terminal V3 events: a turn that ends without one is `stream_incomplete`. */
export const TERMINAL_TYPES: ReadonlySet<string> = new Set([
  'complete',
  'interrupt',
  'continuation_available',
  'error',
]);

/**
 * Adds what the raw log does not say by itself: the gap before each event and, on
 * the closing line of a turn, how many events came, the longest silence and how the
 * turn ended. A long gap or a missing terminal is what a reviewer looks for.
 */
export function annotate(entries: readonly LogEntry[]): AnnotatedEntry[] {
  let previousMs = 0;
  let events = 0;
  let maxGapMs = 0;
  let lastType: string | null = null;
  return entries.map((entry): AnnotatedEntry => {
    if (entry.kind === 'open') {
      previousMs = 0;
      events = 0;
      maxGapMs = 0;
      lastType = null;
      return { kind: 'open', entry };
    }
    if (entry.kind === 'event') {
      const gapMs = entry.elapsedMs - previousMs;
      previousMs = entry.elapsedMs;
      events += 1;
      maxGapMs = Math.max(maxGapMs, gapMs);
      lastType = entry.event.type;
      return { kind: 'event', entry, gapMs };
    }
    return { kind: 'close', entry, stats: { events, maxGapMs, lastType } };
  });
}

/** Event types a reader may hide; they are still counted in the turn stats. */
export type NoiseFilter = 'heartbeat' | 'deltas';

export function isNoise(type: string, hidden: readonly NoiseFilter[]): boolean {
  if (hidden.includes('heartbeat') && type === 'heartbeat') return true;
  if (
    hidden.includes('deltas') &&
    (type === 'message_delta' || type === 'reasoning_delta')
  ) {
    return true;
  }
  return false;
}

/** Colour family of an event type, so tools, sources and endings stand out in the log. */
export type EventTone =
  'meta' | 'text' | 'tool' | 'source' | 'good' | 'warn' | 'bad';

export function eventTone(type: string): EventTone {
  switch (type) {
    case 'message_delta':
    case 'reasoning_delta':
      return 'text';
    case 'tool_execution_start':
    case 'tool_execution_end':
    case 'subagent_start':
    case 'subagent_end':
      return 'tool';
    case 'sources':
    case 'rich_items':
      return 'source';
    case 'complete':
      return 'good';
    case 'interrupt':
    case 'continuation_available':
      return 'warn';
    case 'error':
      return 'bad';
    default:
      // run_start, agent_selected, heartbeat
      return 'meta';
  }
}
