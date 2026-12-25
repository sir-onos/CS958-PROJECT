/** Starts the web app with demo sign-in, and the mock API unless --java is given. Ctrl+C stops both. */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const production = process.argv.includes('--built');
// The Java API runs by itself. See "Use the Java API" in README.md.
const java = process.argv.includes('--java');
const env = {
  ...process.env,
  API_ORIGIN: java ? process.env.API_ORIGIN ?? 'http://127.0.0.1:8080' : `http://127.0.0.1:${process.env.MOCK_API_PORT ?? 4010}`,
  DEMO_SIGN_IN: 'true',
};
const children = [
  ...(java ? [] : [['mock-api/main.ts']]),
  ['node_modules/next/dist/bin/next', production ? 'start' : 'dev', '--hostname', 'localhost', '--port', process.env.PORT ?? '3000'],
].map((args) => spawn(process.execPath, args, { cwd, env, stdio: 'inherit' }));

const stop = (code: number) => {
  for (const child of children) child.kill();
  process.exitCode = code;
};
for (const child of children) child.on('exit', (code) => stop(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => stop(0));
