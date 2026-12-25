import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, test } from 'node:test';
import type { Availability, Call, LiveKitConnection, PatientAppointment, PatientClinic } from '../src/api/generated/types.gen.ts';
import { createMockApi } from './server.ts';
import type { VideoSupplier } from './video/supplier.ts';

process.env.MOCK_TODAY = '2027-01-07';

/** A supplier that can be switched off, and that remembers what it was told. */
function fake(id: string) {
  const supplier = {
    id, up: true, slow: 0, asked: [] as unknown[], closed: [] as string[],
    isUp: async () => { await new Promise((done) => setTimeout(done, supplier.slow)); return supplier.up; },
    join: async (call: { room: string; attempt: number; encryptionKey: string }, role: string) => {
      supplier.asked.push([call.room, role]);
      return { kind: 'livekit' as const, attempt: call.attempt, url: `ws://${id}`, token: `${call.room}/${role}`, encryptionKey: call.encryptionKey };
    },
    close: async (room: string) => {
      supplier.closed.push(room);
      if (!supplier.up) throw new Error('down');
    },
  };
  return supplier satisfies VideoSupplier;
}
const first = fake('first');
const second = fake('second');
const server = createMockApi([first, second]);
let base = '';
let id = '';

before(async () => {
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => { server.close(); });

async function send<T = { code: string }>(who: string, method: string, path: string, body?: unknown) {
  const response = await fetch(`${base}/api/v1${path}`, {
    method, headers: { authorization: `Bearer demo-${who}`, 'idempotency-key': randomUUID() }, ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, body: (await response.json()) as T };
}
const call = <T = Call>(who: string, step = '', body?: unknown) => send<T>(who, step ? 'POST' : 'GET', `/appointments/${id}/call${step}`, body);

async function book(channel: string) {
  const clinics = await send<PatientClinic[]>('amara', 'GET', '/patient/clinics');
  const { body } = await send<Availability>('amara', 'GET', `/patient/clinics/${clinics.body.find((c) => c.onlineBooking)!.id}/availability`);
  const slotId = body.days[0]!.clinicians[0]!.slots[0]!.id;
  id = (await send<PatientAppointment>('amara', 'POST', '/patient/appointments', { slotId, kind: 'follow_up', channel })).body.id;
}
const start = () => send('priya', 'POST', `/appointments/${id}/consultation/start`);

beforeEach(async () => {
  await fetch(`${base}/mock/reset`, { method: 'POST' });
  for (const s of [first, second]) Object.assign(s, { up: true, slow: 0, asked: [], closed: [] });
  await book('video');
  await start();
});

test('the patient gets no pass until the clinician starts the call', async () => {
  assert.equal((await call('amara')).body.status, 'waiting');
  assert.equal((await call('amara', '/join')).status, 409);
  await call('priya', '/open');
  const patient = await call<LiveKitConnection>('amara', '/join');
  const clinician = await call<LiveKitConnection>('priya', '/join');
  assert.equal(patient.body.encryptionKey, clinician.body.encryptionKey);
  assert.notEqual(patient.body.token, clinician.body.token);
});

test('nobody else can see, join or control the call', async () => {
  await call('priya', '/open');
  for (const step of ['', '/join']) {
    assert.equal((await call('ben', step)).status, 404);
    assert.equal((await call('joanna', step)).status, 403);
  }
  for (const [step, body] of [['/open'], ['/end'], ['/switch', { fromAttempt: 1, to: 'phone' }]] as const)
    assert.equal((await call('amara', step, body)).status, 403);
  assert.equal((await call('priya')).body.status, 'open');
});

test('a supplier is told only a random room and a role, never the encryption key', async () => {
  await call('priya', '/open');
  await call('amara', '/join');
  const [room, role] = first.asked[0] as [string, string];
  assert.equal(role, 'patient');
  assert.match(room, /^[0-9a-f-]{36}$/);
  assert.notEqual(room, id);
});

test('a new call skips a supplier that is down, and goes to the phone when all are', async () => {
  first.up = false;
  await call('priya', '/open');
  assert.equal((await call<LiveKitConnection>('amara', '/join')).body.url, 'ws://second');
  await call('priya', '/end');
  second.up = false;
  const { body } = await call('priya', '/open');
  assert.deepEqual([body.status, body.route, body.patientPhone], ['open', 'phone', '020 7946 0105']);
  assert.equal((await call('amara', '/join')).status, 409);
});

test('when a supplier fails mid-call, both people move to the next one, then to the phone', async () => {
  await call('priya', '/open');
  const before = (await call<LiveKitConnection>('amara', '/join')).body;
  first.up = false;
  const moved = (await call('priya', '/switch', { fromAttempt: 1, to: 'video' })).body;
  assert.deepEqual([moved.attempt, moved.route, moved.moreVideoServices], [2, 'video', false]);
  const joined = await Promise.all(['amara', 'priya'].map((who) => call<LiveKitConnection>(who, '/join')));
  assert.deepEqual(joined.map((r) => r.body.url), ['ws://second', 'ws://second']);
  assert.notEqual(joined[0]!.body.encryptionKey, before.encryptionKey);
  assert.equal(first.closed.length, 1);
  // The first is back, but has already failed in this call.
  first.up = true;
  assert.equal((await call('priya', '/switch', { fromAttempt: 2, to: 'video' })).body.route, 'phone');
});

test('pressing switch twice moves the call once', async () => {
  await call('priya', '/open');
  second.slow = 30;
  const replies = await Promise.all([1, 2].map(() => call('priya', '/switch', { fromAttempt: 1, to: 'video' })));
  assert.deepEqual(replies.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await call('priya')).body.attempt, 2);
});

test('signing the note ends the call and closes the room', async () => {
  await call('priya', '/open');
  await send('priya', 'POST', `/appointments/${id}/consultation/sign`, { text: 'Reviewed.', expectedVersion: 1 });
  assert.equal((await call('amara')).body.status, 'ended');
  assert.equal((await call('amara', '/join')).status, 409);
  assert.equal(first.closed.length, 1);
  assert.equal((await call('priya', '/open')).status, 409);
});

test('only a video appointment whose consultation has started can have a call', async () => {
  await fetch(`${base}/mock/reset`, { method: 'POST' });
  await book('video');
  assert.equal((await call('priya', '/open')).status, 409);
  await fetch(`${base}/mock/reset`, { method: 'POST' });
  await book('phone');
  await start();
  assert.equal((await call('priya', '/open')).status, 409);
});
