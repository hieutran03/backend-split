import { describe, expect, it } from 'vitest';

import { ApiError } from './envelope';
import { HttpClient, type FetchFn, type TokenProvider } from './http-client';

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

const ok = (data: unknown) =>
  json(200, { success: true, code: 'ok', message: 'OK', data });
const unauthorized = () =>
  json(401, {
    success: false,
    code: 'unauthorized',
    message: 'Invalid token',
    data: { reason: 'invalid_token' },
  });

function recordingFetch(responses: Array<() => Response>) {
  const calls: Array<{ url: string; auth: string | undefined }> = [];
  const fetchFn: FetchFn = (url, init) => {
    const headers = init.headers as Record<string, string>;
    calls.push({ url, auth: headers.authorization });
    const next = responses.shift();
    if (!next) throw new Error('unexpected call');
    return Promise.resolve(next());
  };
  return { calls, fetchFn };
}

function tokens(current: string, renewed: string | null) {
  let token = current;
  let renewCalls = 0;
  const provider: TokenProvider = {
    accessToken: () => token,
    renewAfter401: () => {
      renewCalls += 1;
      if (renewed) token = renewed;
      return Promise.resolve(renewed);
    },
  };
  return { provider, renewCalls: () => renewCalls };
}

describe('HttpClient', () => {
  it('unwraps the success envelope and builds the query string', async () => {
    const { calls, fetchFn } = recordingFetch([() => ok({ id: 1 })]);
    const client = new HttpClient('/api/v1', fetchFn);
    const res = await client.get('/x', {
      query: { page: 2, include: ['a', 'b'], skip: undefined },
    });
    expect(res.data).toEqual({ id: 1 });
    expect(calls[0]?.url).toBe('/api/v1/x?page=2&include=a&include=b');
  });

  it('401 ⇒ asks for a new token once and retries with it', async () => {
    const { calls, fetchFn } = recordingFetch([unauthorized, () => ok('fine')]);
    const client = new HttpClient('', fetchFn);
    const t = tokens('old', 'new');
    client.useTokens(t.provider);
    const res = await client.get('/me');
    expect(res.data).toBe('fine');
    expect(calls.map((c) => c.auth)).toEqual(['Bearer old', 'Bearer new']);
    expect(t.renewCalls()).toBe(1);
  });

  it('401 and no new token ⇒ ApiError with code and reason', async () => {
    const { fetchFn } = recordingFetch([unauthorized]);
    const client = new HttpClient('', fetchFn);
    client.useTokens(tokens('old', null).provider);
    const error = await client.get('/me').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).label).toBe('401 unauthorized / invalid_token');
  });

  it('public routes never send a token nor refresh', async () => {
    const { calls, fetchFn } = recordingFetch([unauthorized]);
    const client = new HttpClient('', fetchFn);
    const t = tokens('old', 'new');
    client.useTokens(t.provider);
    await client.post('/auth/login', { auth: false }).catch(() => undefined);
    expect(calls[0]?.auth).toBeUndefined();
    expect(t.renewCalls()).toBe(0);
  });

  it('a body without the envelope is an error too', async () => {
    const { fetchFn } = recordingFetch([() => json(200, { id: 1 })]);
    const error = await new HttpClient('', fetchFn)
      .get('/x')
      .catch((e: unknown) => e);
    expect((error as ApiError).code).toBe('unexpected_response');
  });
});
