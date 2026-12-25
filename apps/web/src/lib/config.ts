import 'server-only';

export const SESSION_COOKIE = 'session';

/** The API's address is known only to the web server. Browsers call this app's own /api/v1. */
export function apiOrigin(): string {
  const origin = process.env.API_ORIGIN;
  if (!origin) throw new Error('API_ORIGIN is not set. See .env.example.');
  return origin;
}

/** Off unless switched on, because the demo page lets anyone act as a made-up person. */
export const demoSignInEnabled = () => process.env.DEMO_SIGN_IN === 'true';
