import { QueryClient } from '@tanstack/react-query';

import { http } from '@/shared/api/http';
import { listenToOtherTabs, sessionStore } from '@/features/auth';

/**
 * Composition root: the only place that connects features to the shared layer
 * (like `<module>.module.ts` in the backend).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
  },
});

export function wire(): void {
  // The HTTP client asks the session for tokens and for a refresh after a 401.
  http.useTokens(sessionStore);
  // Logins, logouts and token rotations of other tabs.
  listenToOtherTabs(window);
  // Never show one user's cached data to the next one.
  let userId = sessionStore.getSnapshot()?.userId ?? null;
  sessionStore.subscribe(() => {
    const next = sessionStore.getSnapshot()?.userId ?? null;
    if (next !== userId) queryClient.clear();
    userId = next;
  });
}
