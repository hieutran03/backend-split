import { ApiError, isErrorEnvelope, isSuccessEnvelope } from './envelope';

/**
 * Port the HTTP client uses to get bearer tokens. `shared/` cannot know about the auth
 * feature, so the feature implements this and `app/wiring.ts` plugs it in: the same
 * port/adapter split as in the backend.
 */
export interface TokenProvider {
  /** Current access token, or null when logged out. */
  accessToken(): string | null;
  /**
   * Called after a 401 with the token that was refused. Returns a usable access token
   * (fresh, or one another caller already obtained), or null when the session is over.
   */
  renewAfter401(refusedToken: string): Promise<string | null>;
}

export type Query = Record<
  string,
  string | number | boolean | readonly string[] | null | undefined
>;

export interface RequestOptions {
  readonly query?: Query;
  readonly body?: unknown;
  /** false for the public auth routes (login, signup, refresh). Default true. */
  readonly auth?: boolean;
  readonly signal?: AbortSignal;
}

export interface ApiResponse<T> {
  readonly status: number;
  readonly message: string;
  readonly data: T;
}

export type FetchFn = (input: string, init: RequestInit) => Promise<Response>;

/**
 * Thin fetch wrapper: base URL, query string, JSON body, bearer token, envelope
 * unwrapping, and ONE retry after a 401 once the token provider renewed the token.
 */
export class HttpClient {
  private tokens: TokenProvider | null = null;

  public constructor(
    private readonly baseUrl: string,
    private readonly fetchFn: FetchFn = (input, init) => fetch(input, init),
  ) {}

  public useTokens(tokens: TokenProvider): void {
    this.tokens = tokens;
  }

  public get<T>(path: string, options?: RequestOptions) {
    return this.request<T>('GET', path, options);
  }

  public post<T>(path: string, options?: RequestOptions) {
    return this.request<T>('POST', path, options);
  }

  public put<T>(path: string, options?: RequestOptions) {
    return this.request<T>('PUT', path, options);
  }

  public patch<T>(path: string, options?: RequestOptions) {
    return this.request<T>('PATCH', path, options);
  }

  public delete<T>(path: string, options?: RequestOptions) {
    return this.request<T>('DELETE', path, options);
  }

  /** JSON route: unwraps the success envelope, throws ApiError otherwise. */
  public async request<T>(
    method: string,
    path: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const response = await this.send(method, path, options);
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok || !isSuccessEnvelope(body)) {
      throw toApiError(response.status, body);
    }
    return {
      status: response.status,
      message: body.message,
      data: body.data as T,
    };
  }

  /**
   * Streaming route: returns the raw Response once the status is 2xx, so the caller
   * reads `response.body`. Errors before the stream starts still come as an envelope.
   */
  public async stream(
    method: string,
    path: string,
    options: RequestOptions = {},
  ): Promise<Response> {
    const response = await this.send(method, path, options);
    if (!response.ok) {
      const body: unknown = await response.json().catch(() => null);
      throw toApiError(response.status, body);
    }
    return response;
  }

  private async send(
    method: string,
    path: string,
    options: RequestOptions,
  ): Promise<Response> {
    const auth = options.auth ?? true;
    const token = auth ? (this.tokens?.accessToken() ?? null) : null;
    const first = await this.fetchOnce(method, path, options, token);
    if (first.status !== 401 || !token || !this.tokens) return first;

    const renewed = await this.tokens.renewAfter401(token);
    if (!renewed) return first;
    return this.fetchOnce(method, path, options, renewed);
  }

  private fetchOnce(
    method: string,
    path: string,
    options: RequestOptions,
    token: string | null,
  ): Promise<Response> {
    const headers: Record<string, string> = { accept: 'application/json' };
    if (options.body !== undefined) {
      headers['content-type'] = 'application/json';
    }
    if (token) headers.authorization = `Bearer ${token}`;
    return this.fetchFn(this.url(path, options.query), {
      method,
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  }

  private url(path: string, query?: Query): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        for (const item of value as readonly string[]) params.append(key, item);
      } else {
        params.set(key, String(value));
      }
    }
    const qs = params.toString();
    return `${this.baseUrl}${path}${qs ? `?${qs}` : ''}`;
  }
}

function toApiError(status: number, body: unknown): ApiError {
  if (isErrorEnvelope(body)) {
    return new ApiError(
      status,
      body.code,
      typeof body.data?.reason === 'string' ? body.data.reason : undefined,
      body.message,
      body,
    );
  }
  return new ApiError(
    status,
    'unexpected_response',
    undefined,
    `HTTP ${status} without the standard envelope`,
    body,
  );
}
