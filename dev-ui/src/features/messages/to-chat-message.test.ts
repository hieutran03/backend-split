import { describe, expect, it } from 'vitest';

import type { BackendUiMessage } from '@/shared/api/contract';
import golden from '../../../../test/fixtures/ui-message-golden.json';
import { toChatMessages } from './to-chat-message';

interface GoldenCase {
  readonly name: string;
  readonly expected: Omit<BackendUiMessage, 'createdAt'>;
}

/**
 * Golden cases the validator rejects today, on purpose kept equal to Python:
 * a blank assistant message projects to `parts: []`, and ai@6.0.0 requires at
 * least one part (TC-75, journal 024). If the backend changes, this list must too.
 */
const KNOWN_REJECTED: Record<string, string> = {
  'assistant blank content': 'Message must contain at least one part',
};

/**
 * The backend's golden UIMessage projections (generated from the Python code,
 * journal 020) run through the AI SDK's own validator: anything it rejects would
 * also be rejected wherever the real frontend or a server validates history.
 */
describe('UIMessage projection is accepted by ai@6.0.0', () => {
  const cases = golden as unknown as GoldenCase[];

  it('has the golden cases', () => {
    expect(cases.length).toBeGreaterThanOrEqual(65);
  });

  it.each(cases.map((c, i) => [`${i} ${c.name}`, c] as const))(
    '%s',
    async (_label, c) => {
      const [checked] = await toChatMessages([
        { ...c.expected, createdAt: '2026-11-01T00:00:00.000Z' },
      ]);
      const known = KNOWN_REJECTED[c.name];
      if (known) {
        expect(checked?.ok ? 'accepted' : checked?.error).toContain(known);
        return;
      }
      expect(checked?.ok ? 'accepted' : checked?.error).toBe('accepted');
      if (checked?.ok) {
        expect(checked.message.parts).toHaveLength(c.expected.parts.length);
      }
    },
  );

  it('reports a message the SDK rejects instead of hiding it', async () => {
    const [checked] = await toChatMessages([
      {
        id: 'm1',
        role: 'assistant',
        content: 'x',
        parts: [{ type: 'text' }],
        metadata: null,
        createdAt: '2026-11-01T00:00:00.000Z',
      },
    ]);
    expect(checked?.ok).toBe(false);
  });
});
