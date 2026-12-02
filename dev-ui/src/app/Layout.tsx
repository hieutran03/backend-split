import { NavLink, Outlet, useLocation } from 'react-router';

import { logout, useSession } from '@/features/auth';
import { ActivityBar } from './ActivityBar';
import { BackendDownBanner, BackendStatusDot } from './BackendStatus';

/** Frame of every logged-in page: top bar, activity bar, backend banner, page. */
export function Layout() {
  const session = useSession();
  const { pathname } = useLocation();
  const onConversations = pathname === '/' || pathname.startsWith('/c/');

  return (
    <div className="layout">
      <header className="topbar">
        <span className="brand">
          <span className="brand-mark" aria-hidden="true" />
          dev UI <span className="brand-sub">backend-split</span>
        </span>
        <nav className="topnav">
          <NavLink to="/" className={onConversations ? 'active' : undefined}>
            Conversations
          </NavLink>
          <NavLink to="/playground">Engine stream</NavLink>
          <NavLink to="/session">Session</NavLink>
        </nav>
        <span className="grow" />
        <BackendStatusDot />
        <span className="muted small" title={session?.userId}>
          {session?.email}
        </span>
        <button className="link" onClick={() => void logout(false)}>
          Log out
        </button>
      </header>
      <ActivityBar />
      <BackendDownBanner />
      <div className="page">
        <Outlet />
      </div>
    </div>
  );
}
