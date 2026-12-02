import { Navigate, useLocation, useNavigate } from 'react-router';

import { LoginForm, useSession } from '@/features/auth';
import { useDocumentTitle } from '@/shared/hooks/use-document-title';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSession();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  useDocumentTitle('Log in');

  // Already logged in (e.g. in another tab): nothing to do here.
  if (session) return <Navigate to={from} replace />;

  return (
    <main className="login-page">
      <h1 className="brand login-title">
        <span className="brand-mark" aria-hidden="true" />
        backend-split · dev UI
      </h1>
      <p className="muted">Test screens for the backend. Never deployed.</p>
      <LoginForm onDone={() => void navigate(from, { replace: true })} />
    </main>
  );
}
