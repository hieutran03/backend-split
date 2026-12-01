import { useEffect, useState } from 'react';

import { ApiError } from '@/shared/api/envelope';
import { formatDateTime } from '@/shared/format';
import { ErrorBox } from '@/shared/ui/ErrorBox';
import { JsonView } from '@/shared/ui/JsonView';
import { authApi } from './api';
import { logout, sessionStore, useSession, useSessionEvents } from './session';

/**
 * Session lab: watch the token lifecycle (A2–A5) instead of reading about it.
 * Every button says what the backend should answer; the event log shows what happened.
 */
export function SessionPanel() {
  const session = useSession();
  const events = useSessionEvents();
  const secondsLeft = useSecondsUntil(session?.accessExpiresAt ?? 0);
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState<unknown>(null);

  async function run(label: string, action: () => Promise<unknown>) {
    setError(null);
    setResult(null);
    try {
      const value = await action();
      setResult({ action: label, value });
    } catch (caught) {
      setError(caught);
      if (caught instanceof ApiError)
        sessionStore.note(`${label}: ${caught.label}`);
    }
  }

  if (!session) return <p>Not logged in.</p>;

  const previous = sessionStore.previousRefreshToken;

  return (
    <div className="session-panel">
      <section className="card">
        <h2>Current session</h2>
        <dl className="kv">
          <dt>User</dt>
          <dd>
            {session.email} <code>{session.userId}</code>
          </dd>
          <dt>Access token</dt>
          <dd>
            <code>{session.accessToken.slice(0, 24)}…</code>{' '}
            {secondsLeft > 0 ? (
              <span>expires in {secondsLeft}s</span>
            ) : (
              <span className="warn">expired (next call ⇒ 401 ⇒ refresh)</span>
            )}
          </dd>
          <dt>Refresh token</dt>
          <dd>
            <code>{session.refreshToken.slice(0, 16)}…</code> (opaque, single
            use)
          </dd>
        </dl>
      </section>

      <section className="card">
        <h2>Try it</h2>
        <div className="button-grid">
          <button onClick={() => void run('GET /users/me', () => authApi.me())}>
            Call GET /users/me
          </button>
          <button onClick={() => sessionStore.breakAccessToken()}>
            Break the access token
          </button>
          <button
            onClick={() => void run('refresh now', () => sessionStore.renew())}
          >
            Refresh now
          </button>
          <button
            disabled={!previous}
            title="Present the refresh token that was already rotated"
            onClick={() =>
              void run('replay old refresh token', () =>
                authApi.refresh(previous ?? ''),
              )
            }
          >
            Replay the old refresh token
          </button>
          <button onClick={() => void run('logout', () => logout(false))}>
            Log out this device
          </button>
          <button onClick={() => void run('logout all', () => logout(true))}>
            Log out all devices
          </button>
        </div>
        <ul className="muted small">
          <li>
            <b>Break, then call /users/me</b>: one 401, one{' '}
            <code>POST /auth/refresh</code>, then the call succeeds.
          </li>
          <li>
            <b>Replay the old refresh token</b> (after a refresh): 401{' '}
            <code>refresh_token_reused</code> and the backend revokes the whole
            chain, so the next refresh of the current token fails too.
          </li>
          <li>
            <b>Two tabs</b>: break the token in both, then call /users/me in
            both quickly. Only one tab should refresh; the other logs{' '}
            <code>refresh-adopted</code>. Log out in one tab: the other goes to
            the login page.
          </li>
          <li>
            An access token stays valid until it expires even after logout (A4).
          </li>
        </ul>
        <ErrorBox error={error} />
        {result !== null && <JsonView value={result} label="Result" open />}
      </section>

      <section className="card">
        <h2>Event log (this tab)</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Event</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event, index) => (
              <tr key={`${event.at}-${index}`}>
                <td>{formatDateTime(new Date(event.at).toISOString())}</td>
                <td>
                  <code>{event.kind}</code>
                </td>
                <td>{event.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function useSecondsUntil(epochMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return Math.max(0, Math.round((epochMs - now) / 1000));
}
