import { Navigate, Outlet, useLocation } from 'react-router';

import { useSession } from './session';

/** Route guard: no session (logged out here or in another tab) ⇒ login page, then back. */
export function RequireSession() {
  const session = useSession();
  const location = useLocation();
  if (!session) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return <Outlet />;
}
