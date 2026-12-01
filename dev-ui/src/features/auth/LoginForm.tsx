import { useState, type FormEvent } from 'react';

import { ErrorBox } from '@/shared/ui/ErrorBox';
import { authApi } from './api';
import { sessionStore } from './session';

type Mode = 'login' | 'signup';

/** A2 login, A1 signup (then logs in with the same credentials). */
export function LoginForm({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('dev@example.local');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice('');
    try {
      if (mode === 'signup') {
        const created = await authApi.signup({ username, email, password });
        setNotice(`Signed up as ${created.data.email} (${created.status})`);
      }
      const token = await authApi.login({ email, password });
      sessionStore.signIn(token.data, email);
      onDone();
    } catch (caught) {
      setError(caught);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card login-form" onSubmit={(e) => void submit(e)}>
      <div className="tabs">
        <button
          type="button"
          className={mode === 'login' ? 'active' : ''}
          onClick={() => setMode('login')}
        >
          Log in
        </button>
        <button
          type="button"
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
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />
      </label>
      <button type="submit" className="primary" disabled={busy}>
        {mode === 'login' ? 'Log in' : 'Sign up and log in'}
      </button>
      {notice && <p className="muted">{notice}</p>}
      <ErrorBox error={error} />
      <p className="muted small">
        Seeded users (<code>pnpm db:seed</code>): <code>dev@example.local</code>{' '}
        and <code>other@example.local</code>, password{' '}
        <code>dev-password-123</code>.
      </p>
    </form>
  );
}
