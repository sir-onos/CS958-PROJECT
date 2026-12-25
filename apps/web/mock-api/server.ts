/** Serves the contract. Requests and replies are both checked against it, so the mock cannot drift. */
import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';
import { clinicToday } from './clock.ts';
import { handlers, Refusal, type Reply } from './handlers.ts';
import { CALLERS, createState, type State } from './seed.ts';
import { suppliersFromEnv } from './video/index.ts';
import type { VideoSupplier } from './video/supplier.ts';

interface Media { content?: Record<string, { schema: object }> }
interface Parameter { name: string; in: string; required?: boolean; schema: object }
interface Operation {
  operationId: string; parameters?: (Parameter | { $ref: string })[]; requestBody?: Media; responses: Record<string, Media | { $ref: string }>;
}

const contract = parse(readFileSync(new URL('../../../packages/contracts/telemedicine-v1.yaml', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats.default(ajv);

function resolve<T>(node: T | { $ref: string }): T {
  if (!node || typeof node !== 'object' || !('$ref' in node)) return node as T;
  return node.$ref.slice(2).split('/').reduce((at, key) => at[key], contract) as T;
}
const compile = (schema: object) => ajv.compile({ ...schema, components: contract.components });
const schemaOf = (media: Media) => Object.values(media.content ?? {})[0]!.schema;

const routes = Object.entries(contract.paths as Record<string, Record<string, Operation>>).flatMap(([path, methods]) =>
  Object.entries(methods).map(([method, op]) => {
    const run = handlers[op.operationId];
    if (!run) throw new Error(`The contract has ${op.operationId}, but the mock does not`);
    return {
      method: method.toUpperCase(), op, run,
      pattern: new RegExp(`^${path.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)')}$`),
      parameters: (op.parameters ?? []).map(resolve).map((p) => ({ ...p, valid: compile(p.schema) })),
      validBody: op.requestBody && compile(schemaOf(op.requestBody)),
      validReply: Object.fromEntries(Object.entries(op.responses).map(([status, r]) => [status, compile(schemaOf(resolve(r)))])),
    };
  }));

async function readJson(request: IncomingMessage): Promise<unknown> {
  let text = '';
  for await (const chunk of request) text += chunk;
  try {
    return text ? JSON.parse(text) : undefined;
  } catch {
    throw new Refusal(400, 'invalid_request', 'The request is not valid JSON');
  }
}

async function answer(request: IncomingMessage, state: State, video: VideoSupplier[]): Promise<Reply> {
  const url = new URL(request.url ?? '/', 'http://mock');
  const route = routes.find((r) => r.method === request.method && r.pattern.test(url.pathname));
  if (!route) throw new Refusal(404, 'not_found', 'Not found');
  const caller = CALLERS[request.headers.authorization?.replace(/^Bearer /, '') ?? ''];
  if (!caller) throw new Refusal(401, 'not_signed_in', 'Please sign in');

  const params: Record<string, string> = { ...route.pattern.exec(url.pathname)!.groups };
  for (const p of route.parameters) {
    const value = p.in === 'path' ? params[p.name] : p.in === 'query' ? url.searchParams.get(p.name) : request.headers[p.name.toLowerCase()];
    if (typeof value !== 'string' || !p.valid(value)) throw new Refusal(400, 'invalid_request', `${p.name} is missing or not valid`);
    if (p.in === 'query') params[p.name] = value;
  }
  const body = await readJson(request);
  if (route.validBody && !route.validBody(body)) throw new Refusal(400, 'invalid_request', 'The request is not valid');

  const reply = await route.run({ state, video, caller, params, body, idempotencyKey: String(request.headers['idempotency-key'] ?? '') });
  const valid = route.validReply[reply.status];
  if (!valid?.(reply.body)) throw new Error(`${route.op.operationId} broke the contract: ${ajv.errorsText(valid?.errors)}`);
  return reply;
}

export function createMockApi(video: VideoSupplier[] = suppliersFromEnv()): Server {
  let state = createState(clinicToday());
  return createServer(async (request, response) => {
    const send = (status: number, body: unknown) => {
      response.writeHead(status, { 'content-type': status < 400 ? 'application/json' : 'application/problem+json', 'cache-control': 'no-store' });
      response.end(JSON.stringify(body));
    };
    try {
      if (request.url === '/mock/health') return send(200, { ok: true });
      if (request.url === '/mock/reset' && request.method === 'POST') {
        state = createState(clinicToday());
        return send(200, { ok: true });
      }
      const reply = await answer(request, state, video);
      send(reply.status, reply.body);
    } catch (error) {
      if (error instanceof Refusal) return send(error.status, { title: error.message, status: error.status, code: error.code });
      console.error(error);
      send(500, { title: 'The mock API failed', status: 500, code: 'unavailable' });
    }
  });
}
