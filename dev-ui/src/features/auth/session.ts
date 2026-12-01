import { useSyncExternalStore } from 'react';

import { authApi } from './api';
import { SESSION_STORAGE_KEY, SessionStore } from './session-store';

/** The app's session, shared by every tab through localStorage. */
export const sessionStore = new SessionStore({
  storage: window.localStorage,
  refresh: async (refreshToken) => (await authApi.refresh(refreshToken)).data,
  now: () => Date.now(),
  withLock: 'locks' in navigator ? withWebLock : undefined,
});

/** Web Locks: one holder per name across every tab of this origin. */
async function withWebLock<T>(name: string, run: () => Promise<T>): Promise<T> {
  return await navigator.locks.request(name, run);
}

/** Follow logins, logouts and token rotations done in other tabs. */
export function listenToOtherTabs(target: Window): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SESSION_STORAGE_KEY || event.key === null) {
      sessionStore.syncFromStorage();
    }
  };
  target.addEventListener('storage', onStorage);
  return () => target.removeEventListener('storage', onStorage);
}

export function useSession() {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot);
}

export function useSessionEvents() {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.getEvents);
}

/** A4: revoke on the server first, then forget locally (even if the call failed). */
export async function logout(allDevices: boolean): Promise<string> {
  const session = sessionStore.getSnapshot();
  let detail = allDevices ? 'logout all devices' : 'logout this device';
  try {
    const result = await authApi.logout(
      allDevices
        ? { allDevices: true }
        : { refreshToken: session?.refreshToken },
    );
    detail += ` — revokedCount=${result.data.revokedCount}`;
  } catch (error) {
    detail += ` — server call failed: ${String(error)}`;
  }
  sessionStore.signOut(detail);
  return detail;
}
