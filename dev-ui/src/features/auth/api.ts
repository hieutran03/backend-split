import { http } from '@/shared/api/http';
import type {
  LoginBody,
  LogoutBody,
  SignupBody,
  TokenView,
  UserView,
} from '@/shared/api/contract';

/** A1–A5. Login, signup and refresh are public routes (no bearer token). */
export const authApi = {
  signup: (body: SignupBody) =>
    http.post<UserView>('/auth/signup', { body, auth: false }),

  login: (body: LoginBody) =>
    http.post<TokenView>('/auth/login', { body, auth: false }),

  /** A3: single use; the backend rotates it and returns a new pair. */
  refresh: (refreshToken: string) =>
    http.post<TokenView>('/auth/refresh', {
      body: { refreshToken },
      auth: false,
    }),

  logout: (body: LogoutBody) =>
    http.post<{ revokedCount: number }>('/auth/logout', { body }),

  me: () => http.get<UserView>('/users/me'),
};
