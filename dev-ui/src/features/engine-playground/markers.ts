/**
 * Mock Engine scenario markers (backend src/platform/ai-engine/mock/mock-scenario.ts).
 * "Ending" markers pick the terminal event; the mock applies only one (disconnect >
 * error > interrupt > continuation), so the picker treats them as one choice.
 */
export interface Marker {
  readonly name: string;
  readonly hint: string;
}

export const CONTENT_MARKERS: readonly Marker[] = [
  { name: 'tool', hint: 'tool_execution_start/end before the answer' },
  { name: 'reasoning', hint: 'reasoning_delta before the answer' },
  { name: 'sources', hint: 'sources before complete' },
  { name: 'subagent', hint: 'subagent_start/end (planning worker)' },
  { name: 'todo', hint: 'complete carries todoUpdates' },
  { name: 'media', hint: 'complete carries generatedMedia' },
  { name: 'long', hint: 'long answer (~200 tokens)' },
  { name: 'slow', hint: 'every event 10× slower: try Stop, watch heartbeats' },
];

export const ENDING_MARKERS: readonly Marker[] = [
  {
    name: 'interrupt',
    hint: 'stops at a tool needing approval → interrupt (HITL)',
  },
  { name: 'continuation', hint: 'budget exhausted → continuation_available' },
  { name: 'error', hint: 'terminal error (mock_failure)' },
  { name: 'disconnect', hint: 'stream breaks midway, no terminal event' },
];

const tag = (name: string) => `[mock:${name}]`;

export function hasMarker(text: string, name: string): boolean {
  return text.toLowerCase().includes(tag(name));
}

function withoutMarker(text: string, name: string): string {
  // Marker names are plain [a-z] words, so no regex escaping is needed.
  const pattern = new RegExp(String.raw`\s*\[mock:${name}\]`, 'gi');
  return text.replace(pattern, '').trim();
}

function withMarker(text: string, name: string): string {
  return `${text.trimEnd()} ${tag(name)}`.trim();
}

/** Adds the marker, or removes it when it is already there. */
export function toggleMarker(text: string, name: string): string {
  return hasMarker(text, name)
    ? withoutMarker(text, name)
    : withMarker(text, name);
}

/** Sets the ending: removes every other ending marker; `null` = normal `complete`. */
export function setEnding(text: string, name: string | null): string {
  let next = text;
  for (const marker of ENDING_MARKERS) next = withoutMarker(next, marker.name);
  return name ? withMarker(next, name) : next;
}

/** The ending the text asks for, as the mock would pick it; null = `complete`. */
export function currentEnding(text: string): string | null {
  for (const name of ['disconnect', 'error', 'interrupt', 'continuation']) {
    if (hasMarker(text, name)) return name;
  }
  return null;
}
