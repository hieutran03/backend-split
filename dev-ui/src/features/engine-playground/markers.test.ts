import { describe, expect, it } from 'vitest';

import { currentEnding, hasMarker, setEnding, toggleMarker } from './markers';

describe('playground markers', () => {
  it('toggles a content marker on and off', () => {
    const on = toggleMarker('Hello', 'tool');
    expect(on).toBe('Hello [mock:tool]');
    expect(hasMarker(on, 'tool')).toBe(true);
    expect(toggleMarker(on, 'tool')).toBe('Hello');
  });

  it('keeps one ending only', () => {
    const errored = setEnding('Hi [mock:tool] [mock:interrupt]', 'error');
    expect(errored).toBe('Hi [mock:tool] [mock:error]');
    expect(currentEnding(errored)).toBe('error');
    expect(setEnding(errored, null)).toBe('Hi [mock:tool]');
  });

  it('reads the ending with the mock priority (disconnect wins)', () => {
    expect(currentEnding('x [mock:interrupt] [mock:disconnect]')).toBe(
      'disconnect',
    );
    expect(currentEnding('plain')).toBeNull();
  });

  it('matches markers regardless of case, like the mock', () => {
    expect(hasMarker('Hi [MOCK:Tool]', 'tool')).toBe(true);
    expect(toggleMarker('Hi [MOCK:Tool]', 'tool')).toBe('Hi');
  });
});
