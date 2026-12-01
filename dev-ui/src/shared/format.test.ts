import { describe, expect, it } from 'vitest';

import { formatDuration, formatRelative } from './format';

describe('formatRelative', () => {
  const now = Date.parse('2026-12-01T12:00:00Z');
  const ago = (ms: number) => new Date(now - ms).toISOString();

  it('says "just now" for the last 45 seconds, both ways', () => {
    expect(formatRelative(ago(10_000), now)).toBe('just now');
    expect(formatRelative(ago(-30_000), now)).toBe('just now');
  });

  it('counts minutes, hours and days', () => {
    expect(formatRelative(ago(5 * 60_000), now)).toBe('5 min ago');
    expect(formatRelative(ago(3 * 3_600_000), now)).toBe('3 h ago');
    expect(formatRelative(ago(2 * 86_400_000), now)).toBe('2 d ago');
  });

  it('reads a future time as "in …" (seeded rows, clock skew)', () => {
    expect(formatRelative(ago(-2 * 60_000), now)).toBe('in 2 min');
  });

  it('falls back to the date after a week, and keeps garbage as is', () => {
    expect(formatRelative(ago(30 * 86_400_000), now)).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );
    expect(formatRelative('not a date', now)).toBe('not a date');
    expect(formatRelative(null, now)).toBe('');
  });
});

describe('formatDuration', () => {
  it('uses ms below a second, then seconds', () => {
    expect(formatDuration(820)).toBe('820 ms');
    expect(formatDuration(8140)).toBe('8.14 s');
    expect(formatDuration(12_345)).toBe('12.3 s');
  });
});
