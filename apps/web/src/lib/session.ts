import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import type { Me } from '@/api/generated';
import { zMe } from '@/api/generated/zod.gen';
import { SESSION_COOKIE, apiOrigin } from './config';

const getMe = cache(async (): Promise<Me | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const reply = await fetch(`${apiOrigin()}/api/v1/me`, {
    headers: { authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(10_000),
  });
  if (reply.status === 401) return null;
  if (!reply.ok) throw new Error(`The API answered ${reply.status} when asked who is signed in`);
  return zMe.parse(await reply.json());
});

/*
 * These send people to the right place. They do not protect data: the API checks every request itself.
 */
export async function requirePatient(): Promise<Me> {
  const me = await getMe();
  if (!me?.isPatient) redirect('/');
  return me;
}

export async function requireStaff(permission: string): Promise<Me & { staff: NonNullable<Me['staff']> }> {
  const me = await getMe();
  if (!me?.staff?.permissions.includes(permission)) redirect('/');
  return { ...me, staff: me.staff };
}
