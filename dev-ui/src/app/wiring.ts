import { MutationCache, QueryClient } from '@tanstack/react-query';

import { http } from '@/shared/api/http';
import '@/shared/api/query-meta';
import { toast } from '@/shared/ui/toast-store';
import { listenToOtherTabs, sessionStore } from '@/features/auth';

/**
 * Composition root: the only place that connects features to the shared layer
 * (like `<module>.module.ts` in the backend).
 *
 * Every failed action (mutation) becomes a toast named after it ("Fork
 * conversation failed — 409 …"), so components do not each need an error box;
 * `meta.successMessage` adds a success toast. Data that fails to LOAD is shown in
 * place, with a Retry button, by the component.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _result, mutation) => {
      if (mutation.meta?.toastError === false) return;
      toast.failure(mutation.meta?.action ?? 'Request', error);
    },
    onSuccess: (_data, _variables, _result, mutation) => {
      const message = mutation.meta?.successMessage;
      if (message) toast.success(message);
    },
  }),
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
