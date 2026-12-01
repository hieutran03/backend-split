import { useQuery } from '@tanstack/react-query';

import { describeError } from '@/shared/api/describe-error';
import { http } from '@/shared/api/http';
import { queryKeys } from '@/shared/api/query-keys';
import { API_BASE_URL } from '@/shared/config';

/** H9 liveness, polled: every 30 s while up, every 5 s while down. */
function useBackendHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: async () =>
      (await http.get<{ status: string }>('/health', { auth: false })).data,
    refetchInterval: (query) =>
      query.state.status === 'error' ? 5000 : 30_000,
    retry: false,
  });
}

/** Dot in the top bar: is the backend there at all? */
export function BackendStatusDot() {
  const health = useBackendHealth();
  const state = health.isError ? 'down' : health.isSuccess ? 'up' : 'unknown';
  return (
    <span
      className={`backend-dot backend-${state}`}
      title={
        state === 'down'
          ? 'Backend unreachable'
          : state === 'up'
            ? `Backend up (GET ${API_BASE_URL}/health)`
            : 'Checking the backend…'
      }
    >
      backend
    </span>
  );
}

/**
 * Says so plainly when the backend is down, instead of every screen failing in its
 * own way, and how to fix it. Clears by itself once the poll succeeds.
 */
export function BackendDownBanner() {
  const health = useBackendHealth();
  if (!health.isError) return null;
  const { title, detail } = describeError(health.error);
  return (
    <div className="banner banner-error" role="alert">
      <div className="grow">
        <strong>The backend does not answer</strong>{' '}
        <span className="small">
          (GET {API_BASE_URL}/health: {title}
          {detail ? ` — ${detail}` : ''})
        </span>
        <div className="small">
          Start it with <code>pnpm dev</code> (port 3000), or point the proxy
          elsewhere with <code>DEV_UI_API_TARGET</code>. Checking again every 5
          s.
        </div>
      </div>
      <button onClick={() => void health.refetch()}>Retry now</button>
    </div>
  );
}
