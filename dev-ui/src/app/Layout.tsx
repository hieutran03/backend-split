import { NavLink, Outlet } from 'react-router';

import { logout, useSession } from '@/features/auth';

/** Top bar shared by every logged-in page. */
export function Layout() {
  const session = useSession();
  return (
    <div className="layout">
      <nav className="topbar">
        <b>dev UI</b>
        <NavLink to="/" end>
          Conversations
        </NavLink>
        <NavLink to="/playground">Engine stream</NavLink>
        <NavLink to="/session">Session</NavLink>
        <span className="grow" />
        <span className="muted small">{session?.email}</span>
        <button className="link" onClick={() => void logout(false)}>
          Log out
        </button>
      </nav>
      <Outlet />
    </div>
  );
}
