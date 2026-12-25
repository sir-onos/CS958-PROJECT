'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, demoSignInEnabled } from '@/lib/config';
import { PERSONAS } from './personas';

export async function signInAs(form: FormData) {
  if (!demoSignInEnabled()) throw new Error('Demo sign-in is switched off');
  const persona = PERSONAS.find((p) => p.token === form.get('token'));
  if (!persona) throw new Error('Unknown demo person');
  (await cookies()).set(SESSION_COOKIE, persona.token, {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/',
  });
  redirect(persona.home);
}
