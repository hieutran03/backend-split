import { useLocation, useNavigate } from 'react-router';

import { LoginForm } from '@/features/auth';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  return (
    <main className="login-page">
      <h1>backend-split · dev UI</h1>
      <LoginForm onDone={() => void navigate(from, { replace: true })} />
    </main>
  );
}
