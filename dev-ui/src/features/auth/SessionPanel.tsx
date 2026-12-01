import { useEffect, useState } from 'react';

import { describeError } from '@/shared/api/describe-error';
import { ApiError } from '@/shared/api/envelope';
import { formatDateTime } from '@/shared/format';
import { CopyButton } from '@/shared/ui/CopyButton';
import { JsonView } from '@/shared/ui/JsonView';
import { RelativeTime } from '@/shared/ui/RelativeTime';
import { authApi } from './api';
import { logout, sessionStore, useSession, useSessionEvents } from './session';

interface RunResult {
  readonly id: number;
  readonly action: string;
  readonly at: string;
  readonly ok: boolean;
  readonly summary: string;
  readonly value: unknown;
}

const MAX_RESULTS = 10;

/**
 * Session lab: watch the token lifecycle (A2–A5) instead of reading about it.
 * Every button says what the backend should answer; the results list keeps the
 * last answers so a sequence (break → call → replay) can be read top to bottom.
 */
export function SessionPanel() {
  const session = useSession();
  const events = useSessionEvents();
  const secondsLeft = useSecondsUntil(session?.accessExpiresAt ?? 0);
  const [results, setResults] = useState<readonly RunResult[]>([]);
  const [running, setRunning] = useState<string | null>(null);

  async function run(action: string, call: () => Promise<unknown>) {
    setRunning(action);
    const at = new Date().toISOString();
    let result: Omit<RunResult, 'id'>;
    try {
      const value = await call();
      result = { action, at, ok: true, summary: 'ok', value };
    } catch (caught) {
      const { title, detail } = describeError(caught);
      if (caught instanceof ApiError) {
        sessionStore.note(`${action}: ${caught.label}`);
      }
      result = {
        action,
        at,
        ok: false,
        summary: detail ? `${title} — ${detail}` : title,
        value: caught instanceof ApiError ? caught.body : String(caught),
      };
    } finally {
      setRunning(null);
    }
    setResults((list) =>
      [{ ...result, id: Date.now() }, ...list].slice(0, MAX_RESULTS),
    );
  }

  if (!session) return <p>Not logged in.</p>;

  const previous = sessionStore.previousRefreshToken;
  const actions: ReadonlyArray<{
    label: string;
    expect: string;
    disabled?: boolean;
    /** A backend call whose answer goes to Results, or a local-only change. */
    call: (() => Promise<unknown>) | (() => void);
  }> = [
    {
      label: 'Call GET /users/me',
      expect: 'Valid token: 200. Broken or expired: 401 → refresh → 200.',
      call: () => authApi.me(),
    },
    {
      label: 'Break the access token',
      expect: 'Local only. The next call gets a 401 and refreshes.',
      call: () => sessionStore.breakAccessToken(),
    },
    {
      label: 'Refresh now',
      expect: 'POST /auth/refresh: 200, new access and refresh token.',
      call: () => sessionStore.renew(),
    },
    {
      label: 'Replay the old refresh token',
      expect: previous
        ? '401 refresh_token_reused, and the whole chain is revoked.'
        : 'Refresh once first: there is no old token yet.',
      disabled: !previous,
      call: () => authApi.refresh(previous ?? ''),
    },
    {
      label: 'Log out this device',
      expect: 'A4 revokes this refresh token; you land on the login page.',
      call: () => logout(false),
    },
    {
      label: 'Log out all devices',
      expect: 'A4 allDevices: every tab and browser must log in again.',
      call: () => logout(true),
    },
  ];

  return (
    <div className="session-panel">
      <section className="card">
        <h2>Current session</h2>
        <dl className="kv">
          <dt>User</dt>
          <dd>
            {session.email} <code>{session.userId}</code>{' '}
            <CopyButton text={session.userId} title="Copy user id" />
          </dd>
          <dt>Access token</dt>
          <dd>
            <code>{session.accessToken.slice(0, 24)}…</code>{' '}
            <CopyButton
              text={session.accessToken}
              title="Copy the bearer token (for curl)"
            />{' '}
            {secondsLeft > 0 ? (
              <span className={secondsLeft < 60 ? 'warn' : ''}>
                expires in {formatSeconds(secondsLeft)}
              </span>
            ) : (
              <span className="warn">expired: next call ⇒ 401 ⇒ refresh</span>
            )}
          </dd>
          <dt>Refresh token</dt>
          <dd>
            <code>{session.refreshToken.slice(0, 16)}…</code>{' '}
            <span className="muted">opaque, single use</span>
          </dd>
        </dl>
      </section>

      <section className="card">
        <h2>Try it</h2>
        <div className="action-grid">
          {actions.map((action) => (
            <div key={action.label} className="action">
              <button
                disabled={action.disabled || running !== null}
                onClick={() => {
                  const outcome = action.call();
                  if (outcome instanceof Promise) {
                    void run(action.label, () => outcome);
                  }
                }}
              >
                {running === action.label ? 'Running…' : action.label}
              </button>
              <span className="muted small">{action.expect}</span>
            </div>
          ))}
        </div>
        <p className="muted small">
          <b>Two tabs</b>: break the token in both, then call /users/me in both
          quickly. Only one tab refreshes; the other logs{' '}
          <code>refresh-adopted</code>. Log out in one tab: the other goes to
          the login page. An access token stays valid until it expires, even
          after logout (A4).
        </p>
      </section>

      <section className="card">
        <div className="row">
          <h2 className="grow">Results</h2>
          {results.length > 0 && (
            <button className="link" onClick={() => setResults([])}>
              Clear
            </button>
          )}
        </div>
        {results.length === 0 && (
          <p className="muted small">Answers of the buttons above land here.</p>
        )}
        <ul className="plain results">
          {results.map((r) => (
            <li key={r.id} className={r.ok ? 'result-ok' : 'result-bad'}>
              <div className="row small">
                <span className={`state-badge state-${r.ok ? 'good' : 'bad'}`}>
                  {r.ok ? 'ok' : 'error'}
                </span>
                <b>{r.action}</b>
                <span className="grow">{r.ok ? '' : r.summary}</span>
                <span className="muted">
                  <RelativeTime iso={r.at} />
                </span>
              </div>
              <JsonView value={r.value} label="answer" />
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Event log (this tab, newest first)</h2>
        <table className="table small">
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

function formatSeconds(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return minutes > 0 ? `${minutes} min ${seconds}s` : `${seconds}s`;
}

function useSecondsUntil(epochMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return Math.max(0, Math.round((epochMs - now) / 1000));
}
