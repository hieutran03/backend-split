import { describe, expect, it } from 'vitest';

import { ApiError } from '@/shared/api/envelope';
import type { TokenView } from '@/shared/api/contract';
import {
  SESSION_STORAGE_KEY,
  SessionStore,
  type SessionDeps,
} from './session-store';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

function token(n: number): TokenView {
  return {
    accessToken: `access-${n}`,
    refreshToken: `refresh-${n}`,
    tokenType: 'bearer',
    expiresIn: 900,
    userId: '00000000-0000-4000-8000-000000000001',
  };
}

/** Two tabs = two stores on the same storage, like two tabs on one localStorage. */
function setup(refresh: SessionDeps['refresh']) {
  const storage = memoryStorage();
  const calls: string[] = [];
  const deps: SessionDeps = {
    storage,
    now: () => 0,
    refresh: (refreshToken) => {
      calls.push(refreshToken);
      return refresh(refreshToken);
    },
  };
  return { storage, calls, tab: () => new SessionStore(deps) };
}

describe('SessionStore', () => {
  it('concurrent 401s in one tab ⇒ ONE refresh call', async () => {
    const { calls, tab } = setup(() => Promise.resolve(token(2)));
    const store = tab();
    store.signIn(token(1), 'dev@example.local');
    const results = await Promise.all([
      store.renewAfter401('access-1'),
      store.renewAfter401('access-1'),
      store.renewAfter401('access-1'),
    ]);
    expect(results).toEqual(['access-2', 'access-2', 'access-2']);
    expect(calls).toEqual(['refresh-1']);
  });

  it('a 401 with an already replaced token reuses the newer one', async () => {
    const { calls, tab } = setup(() => Promise.resolve(token(2)));
    const store = tab();
    store.signIn(token(1), 'dev@example.local');
    await store.renew();
    expect(await store.renewAfter401('access-1')).toBe('access-2');
    expect(calls).toHaveLength(1);
  });

  it('another tab rotated first ⇒ adopt its tokens, no second refresh', async () => {
    const { calls, tab } = setup(() => Promise.resolve(token(2)));
    const tabA = tab();
    tabA.signIn(token(1), 'dev@example.local');
    const tabB = tab(); // reads the same storage
    await tabA.renew(); // tab A rotates: storage now holds refresh-2
    expect(await tabB.renewAfter401('access-1')).toBe('access-2');
    expect(calls).toEqual(['refresh-1']);
    expect(tabB.getEvents()[0]?.kind).toBe('refresh-adopted');
  });

  it('refresh refused with 401 ⇒ session ends and storage is cleared', async () => {
    const { storage, tab } = setup(() =>
      Promise.reject(
        new ApiError(
          401,
          'unauthorized',
          'refresh_token_reused',
          'reused',
          null,
        ),
      ),
    );
    const store = tab();
    store.signIn(token(1), 'dev@example.local');
    expect(await store.renew()).toBeNull();
    expect(store.getSnapshot()).toBeNull();
    expect(storage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(store.getEvents()[0]?.detail).toContain('refresh_token_reused');
  });

  it('a network failure keeps the session (only a 401 ends it)', async () => {
    const { tab } = setup(() =>
      Promise.reject(new TypeError('Failed to fetch')),
    );
    const store = tab();
    store.signIn(token(1), 'dev@example.local');
    expect(await store.renew()).toBeNull();
    expect(store.getSnapshot()?.refreshToken).toBe('refresh-1');
  });

  it('remembers the rotated refresh token for the replay button', async () => {
    const { tab } = setup(() => Promise.resolve(token(2)));
    const store = tab();
    store.signIn(token(1), 'dev@example.local');
    await store.renew();
    expect(store.previousRefreshToken).toBe('refresh-1');
  });
});
