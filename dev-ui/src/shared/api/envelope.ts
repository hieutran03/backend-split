/**
 * The backend's response envelope (§4.1 S1), see the backend's
 * src/platform/http/envelope.interceptor.ts and app-exception.filter.ts:
 *
 *   success: { success: true,  code: 'ok', message, data }
 *   error:   { success: false, code, message, data: { reason?, errors?, ...details } | null }
 *
 * Streaming routes (NDJSON / SSE) are not wrapped.
 */
export interface SuccessEnvelope<T> {
  readonly success: true;
  readonly code: 'ok';
  readonly message: string;
  readonly data: T;
}

export interface ErrorEnvelope {
  readonly success: false;
  readonly code: string;
  readonly message: string;
  readonly data: {
    readonly reason?: string;
    readonly errors?: unknown;
    readonly [key: string]: unknown;
  } | null;
}

/** A failed call, with the envelope's `code` and `data.reason` kept for the UI. */
export class ApiError extends Error {
  public constructor(
    public readonly status: number,
    public readonly code: string,
    public readonly reason: string | undefined,
    message: string,
    public readonly body: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** e.g. "409 conflict / conversation_turn_conflict" */
  public get label(): string {
    return `${this.status} ${this.code}${this.reason ? ` / ${this.reason}` : ''}`;
  }
}

export function isErrorEnvelope(body: unknown): body is ErrorEnvelope {
  return (
    typeof body === 'object' &&
    body !== null &&
    (body as { success?: unknown }).success === false &&
    typeof (body as { code?: unknown }).code === 'string'
  );
}

export function isSuccessEnvelope(
  body: unknown,
): body is SuccessEnvelope<unknown> {
  return (
    typeof body === 'object' &&
    body !== null &&
    (body as { success?: unknown }).success === true &&
    'data' in body
  );
}
