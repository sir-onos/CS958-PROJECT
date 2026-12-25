/** Starts the mock API and the web app together. Ctrl+C stops both. */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const env = {
  ...process.env,
  API_ORIGIN: `http://127.0.0.1:${process.env.MOCK_API_PORT ?? 4010}`,
  DEMO_SIGN_IN: 'true',
};
const production = process.argv.includes('--built');
const children = [
  ['mock-api/main.ts'],
  ['node_modules/next/dist/bin/next', production ? 'start' : 'dev', '--hostname', 'localhost', '--port', process.env.PORT ?? '3000'],
].map((args) => spawn(process.execPath, args, { cwd, env, stdio: 'inherit' }));

const stop = (code: number) => {
  for (const child of children) child.kill();
  process.exitCode = code;
};
for (const child of children) child.on('exit', (code) => stop(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => stop(0));
