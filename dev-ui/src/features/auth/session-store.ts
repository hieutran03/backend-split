import { ApiError } from '@/shared/api/envelope';
import type { TokenProvider } from '@/shared/api/http-client';
import type { TokenView } from '@/shared/api/contract';

export interface Session {
  readonly userId: string;
  readonly email: string;
  readonly accessToken: string;
  readonly refreshToken: string;
  /** Epoch ms when the access token expires (login time + `expiresIn`). */
  readonly accessExpiresAt: number;
}

export type SessionEventKind =
  | 'login'
  | 'refresh'
  | 'refresh-adopted'
  | 'refresh-failed'
  | 'logout'
  | 'other-tab'
  | 'dev';

export interface SessionEvent {
  readonly at: number;
  readonly kind: SessionEventKind;
  readonly detail: string;
}

/** What the store needs from the outside world; tests pass fakes. */
export interface SessionDeps {
  readonly storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  /** POST /auth/refresh. */
  refresh(refreshToken: string): Promise<TokenView>;
  now(): number;
  /** Cross-tab mutual exclusion (Web Locks). Omitted ⇒ single-flight inside this tab only. */
  withLock?<T>(name: string, run: () => Promise<T>): Promise<T>;
}

export const SESSION_STORAGE_KEY = 'dev-ui.session';
const REFRESH_LOCK = 'dev-ui.refresh';
const MAX_EVENTS = 50;

/**
 * The login session, kept in localStorage so every tab shares it.
 *
 * Why this much care: the backend's refresh token is single use, and presenting an
 * already-used one revokes the whole chain (401 `refresh_token_reused`, A3). A client
 * that refreshes twice in parallel logs itself out. So a refresh is single-flight:
 *  - inside a tab, concurrent 401s share one promise;
 *  - across tabs, a Web Lock serialises them, and a tab that waited re-reads storage:
 *    if another tab already rotated the token it adopts that one instead of refreshing.
 *
 * Framework-free on purpose (React reads it through useSyncExternalStore).
 */
export class SessionStore implements TokenProvider {
  private session: Session | null;
  private events: readonly SessionEvent[] = [];
  private inFlight: Promise<string | null> | null = null;
  private readonly listeners = new Set<() => void>();
  /** The refresh token before the last rotation, kept only for the "replay" dev button. */
  private rotatedRefreshToken: string | null = null;

  public constructor(private readonly deps: SessionDeps) {
    this.session = this.read();
  }

  // ------------------------------------------------------------ React bindings
  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  public getSnapshot = (): Session | null => this.session;

  public getEvents = (): readonly SessionEvent[] => this.events;

  public get previousRefreshToken(): string | null {
    return this.rotatedRefreshToken;
  }

  // ------------------------------------------------------------ TokenProvider
  public accessToken(): string | null {
    return this.session?.accessToken ?? null;
  }

  public async renewAfter401(refusedToken: string): Promise<string | null> {
    // Another request of this tab already renewed while this one was in flight.
    if (this.session && this.session.accessToken !== refusedToken) {
      return this.session.accessToken;
    }
    return this.renew();
  }

  // ------------------------------------------------------------ actions
  public signIn(token: TokenView, email: string): void {
    this.rotatedRefreshToken = null;
    this.save(this.toSession(token, email));
    this.log('login', `user ${token.userId}`);
  }

  public signOut(detail: string): void {
    this.save(null);
    this.log('logout', detail);
  }

  /** Single-flight refresh; resolves to the new access token or null (session over). */
  public renew(): Promise<string | null> {
    this.inFlight ??= this.runRefresh().finally(() => {
      this.inFlight = null;
    });
    return this.inFlight;
  }

  /** Another tab changed localStorage (the `storage` event). */
  public syncFromStorage(): void {
    const stored = this.read();
    const before = this.session;
    this.session = stored;
    if (!stored) this.log('other-tab', 'another tab logged out');
    else if (!before) this.log('other-tab', 'another tab logged in');
    else if (stored.refreshToken !== before.refreshToken) {
      this.log('other-tab', 'another tab rotated the tokens');
    }
    this.notify();
  }

  /** Dev button: make the next API call fail with 401, to watch the refresh happen. */
  public breakAccessToken(): void {
    if (!this.session) return;
    this.save({ ...this.session, accessToken: 'broken.access.token' });
    this.log('dev', 'access token replaced by an invalid one');
  }

  public note(detail: string): void {
    this.log('dev', detail);
  }

  // ------------------------------------------------------------ internals
  private async runRefresh(): Promise<string | null> {
    const startedWith = this.session?.refreshToken ?? null;
    const refresh = async (): Promise<string | null> => {
      // Re-read: while this tab waited for the lock another tab may have rotated.
      const stored = this.read();
      if (!stored) {
        this.session = null;
        this.notify();
        return null;
      }
      if (startedWith && stored.refreshToken !== startedWith) {
        this.save(stored);
        this.log(
          'refresh-adopted',
          'another tab refreshed first; reused its tokens',
        );
        return stored.accessToken;
      }
      try {
        const token = await this.deps.refresh(stored.refreshToken);
        this.rotatedRefreshToken = stored.refreshToken;
        this.save(this.toSession(token, stored.email));
        this.log('refresh', 'POST /auth/refresh → new access + refresh token');
        return token.accessToken;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          this.save(null);
          this.log('refresh-failed', `${error.label} — session ended`);
        } else {
          this.log('refresh-failed', String(error));
        }
        return null;
      }
    };
    return this.deps.withLock
      ? this.deps.withLock(REFRESH_LOCK, refresh)
      : refresh();
  }

  private toSession(token: TokenView, email: string): Session {
    return {
      userId: token.userId,
      email,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      accessExpiresAt: this.deps.now() + token.expiresIn * 1000,
    };
  }

  private read(): Session | null {
    try {
      const raw = this.deps.storage.getItem(SESSION_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  }

  private save(session: Session | null): void {
    this.session = session;
    try {
      if (session) {
        this.deps.storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        this.deps.storage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Storage blocked (private mode): the session still lives in memory.
    }
    this.notify();
  }

  private log(kind: SessionEventKind, detail: string): void {
    this.events = [{ at: this.deps.now(), kind, detail }, ...this.events].slice(
      0,
      MAX_EVENTS,
    );
    this.notify();
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}
