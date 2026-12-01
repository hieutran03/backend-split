import { describe, expect, it } from 'vitest';

import { ConfirmStore } from './confirm-store';

describe('ConfirmStore', () => {
  it('resolves with the answer and clears the request', async () => {
    const store = new ConfirmStore();
    const answer = store.ask({ title: 'Delete?' });
    expect(store.getSnapshot()?.title).toBe('Delete?');
    store.answer(true);
    await expect(answer).resolves.toBe(true);
    expect(store.getSnapshot()).toBeNull();
  });

  it('cancels an open question when a new one comes', async () => {
    const store = new ConfirmStore();
    const first = store.ask({ title: 'First' });
    const second = store.ask({ title: 'Second' });
    await expect(first).resolves.toBe(false);
    store.answer(true);
    await expect(second).resolves.toBe(true);
  });

  it('ignores an answer when nothing is asked', () => {
    const store = new ConfirmStore();
    expect(() => store.answer(false)).not.toThrow();
  });
});
