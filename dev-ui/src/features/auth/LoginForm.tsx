import { useState, type FormEvent } from 'react';

import { ErrorBox } from '@/shared/ui/ErrorBox';
import { toast } from '@/shared/ui/toast-store';
import { authApi } from './api';
import { sessionStore } from './session';

type Mode = 'login' | 'signup';

/** The users `pnpm db:seed` creates; one click logs in as one of them. */
const SEEDED_USERS = ['dev@example.local', 'other@example.local'] as const;
const SEEDED_PASSWORD = 'dev-password-123';

/** A2 login, A1 signup (then logs in with the same credentials). */
export function LoginForm({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState<string>(SEEDED_USERS[0]);
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  async function logIn(credentials: { email: string; password: string }) {
    setBusy(true);
    setError(null);
    try {
      if (mode === 'signup') {
        const created = await authApi.signup({ username, ...credentials });
        toast.success(`Signed up as ${created.data.email}`, {
          detail: `A1 answered ${created.status}`,
        });
      }
      const token = await authApi.login(credentials);
      sessionStore.signIn(token.data, credentials.email);
      onDone();
    } catch (caught) {
      setError(caught);
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void logIn({ email, password });
  }

  const ready =
    email.trim() && password && (mode === 'login' || username.trim());

  return (
    <div className="login-box">
      {mode === 'login' && (
        <section className="card quick-login">
          <h3>Seeded users</h3>
          <p className="muted small">
            From <code>pnpm db:seed</code>, password{' '}
            <code>{SEEDED_PASSWORD}</code>.
          </p>
          <div className="quick-users">
            {SEEDED_USERS.map((user) => (
              <button
                key={user}
                className="quick-user"
                aria-label={`Log in as ${user}`}
                disabled={busy}
                onClick={() => {
                  setEmail(user);
                  void logIn({ email: user, password: SEEDED_PASSWORD });
                }}
              >
                <span className="avatar avatar-user" aria-hidden="true">
                  {user.charAt(0).toUpperCase()}
                </span>
                <span className="quick-user-text">
                  <b>{user}</b>
                  <span className="muted small">one-click login</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <form className="card login-form" onSubmit={submit}>
        <div className="tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'active' : ''}
            onClick={() => setMode('login')}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => setMode('signup')}
          >
            Sign up
          </button>
        </div>
        {mode === 'signup' && (
          <label>
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            autoFocus
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={
              mode === 'login' ? 'current-password' : 'new-password'
            }
          />
        </label>
        <button type="submit" className="primary" disabled={busy || !ready}>
          {busy
            ? 'Working…'
            : mode === 'login'
              ? 'Log in'
              : 'Sign up and log in'}
        </button>
        <ErrorBox error={error} />
      </form>
    </div>
  );
}
