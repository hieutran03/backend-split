import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '../api/envelope';
import { ToastStore } from './toast-store';

describe('ToastStore', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('closes a success toast by itself, keeps an error until dismissed', () => {
    const store = new ToastStore();
    store.show('success', 'Saved');
    const errorId = store.show('error', 'Fork failed');
    vi.advanceTimersByTime(60_000);
    expect(store.getSnapshot().map((t) => t.title)).toEqual(['Fork failed']);
    store.dismiss(errorId);
    expect(store.getSnapshot()).toEqual([]);
  });

  it('leaves time to click a toast that has an action', () => {
    const store = new ToastStore();
    store.show('success', 'Forked', {
      action: { label: 'Open', run: () => {} },
    });
    vi.advanceTimersByTime(5000);
    expect(store.getSnapshot()).toHaveLength(1);
    vi.advanceTimersByTime(3500);
    expect(store.getSnapshot()).toHaveLength(0);
  });

  it('counts a repeated toast instead of stacking a copy', () => {
    const store = new ToastStore();
    const first = store.show('error', 'Load failed', { detail: '502' });
    const second = store.show('error', 'Load failed', { detail: '502' });
    expect(second).toBe(first);
    expect(store.getSnapshot()).toHaveLength(1);
    expect(store.getSnapshot()[0]?.count).toBe(2);
  });

  it('keeps only the newest five', () => {
    const store = new ToastStore();
    for (let i = 1; i <= 7; i++) store.show('error', `e${i}`);
    expect(store.getSnapshot().map((t) => t.title)).toEqual([
      'e3',
      'e4',
      'e5',
      'e6',
      'e7',
    ]);
  });

  it('notifies subscribers on every change', () => {
    const store = new ToastStore();
    const listener = vi.fn();
    store.subscribe(listener);
    const id = store.show('info', 'Hello');
    store.dismiss(id);
    store.dismiss(id); // already gone: no extra notification
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe('toast.failure wording', () => {
  it('puts the action first and the API label underneath', async () => {
    const { toast, toastStore } = await import('./toast-store');
    toast.failure(
      'Rate message',
      new ApiError(409, 'conflict', 'feedback_exists', 'Already rated', null),
    );
    const last = toastStore.getSnapshot().at(-1);
    expect(last?.title).toBe('Rate message failed');
    expect(last?.detail).toBe('409 conflict / feedback_exists — Already rated');
  });
});
