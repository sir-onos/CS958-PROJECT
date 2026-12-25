import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, apiOrigin } from '@/lib/config';

/**
 * Passes browser calls on to the API and adds the session token.
 * The token stays in a cookie that page scripts cannot read, and the API's address stays private.
 */
async function forward(request: NextRequest): Promise<Response> {
  const problem = (status: number, code: string, title: string) =>
    Response.json({ title, status, code }, { status, headers: { 'content-type': 'application/problem+json', 'cache-control': 'no-store' } });

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return problem(401, 'not_signed_in', 'Please sign in');

  const headers = new Headers({ authorization: `Bearer ${token}` });
  for (const name of ['content-type', 'idempotency-key']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  try {
    const reply = await fetch(new URL(request.nextUrl.pathname + request.nextUrl.search, apiOrigin()), {
      method: request.method, headers, cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(10_000),
      body: request.method === 'GET' ? undefined : await request.arrayBuffer(),
    });
    return new Response(reply.body, {
      status: reply.status,
      headers: { 'content-type': reply.headers.get('content-type') ?? 'application/json', 'cache-control': 'no-store' },
    });
  } catch {
    return problem(503, 'unavailable', 'The service is not available');
  }
}

export { forward as GET, forward as POST, forward as PUT };
