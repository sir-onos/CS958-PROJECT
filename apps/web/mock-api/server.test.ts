import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, test } from 'node:test';
import type { Availability, ClinicalView, PatientAppointment, PatientClinic, Schedule } from '../src/api/generated/types.gen.ts';
import { openDays, toInstant } from './clock.ts';
import { createMockApi } from './server.ts';

process.env.MOCK_TODAY = '2027-01-07';
const server = createMockApi();
let base = '';

before(async () => {
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => { server.close(); });
beforeEach(() => fetch(`${base}/mock/reset`, { method: 'POST' }));

async function call<T = { code: string }>(who: string, method: string, path: string, body?: unknown, key: string = randomUUID()) {
  const response = await fetch(`${base}/api/v1${path}`, {
    method, headers: { authorization: `Bearer demo-${who}`, 'idempotency-key': key }, ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, body: (await response.json()) as T };
}

const NOTE = 'Dizzy in the mornings';
async function freeSlot() {
  const clinics = await call<PatientClinic[]>('amara', 'GET', '/patient/clinics');
  const clinic = clinics.body.find((c) => c.onlineBooking)!;
  const { body } = await call<Availability>('amara', 'GET', `/patient/clinics/${clinic.id}/availability`);
  return body.days[0]!.clinicians[0]!.slots[0]!;
}
const booking = (slotId: string) => ({ slotId, kind: 'follow_up', channel: 'video', privateNote: NOTE });
const book = async (who = 'amara') => call<PatientAppointment>(who, 'POST', '/patient/appointments', booking((await freeSlot()).id));

test('a request without a known login is refused', async () => {
  assert.equal((await call('nobody', 'GET', '/me')).status, 401);
});

test('reception sees the booking but never the private note', async () => {
  const booked = await book();
  assert.equal(booked.status, 201);
  const schedule = await call<Schedule>('joanna', 'GET', '/schedule?date=2027-01-07');
  assert.ok(schedule.body.appointments.some((a) => a.id === booked.body.id && a.bookedOnline));
  assert.ok(!JSON.stringify(schedule.body).includes(NOTE));
  assert.equal((await call('joanna', 'GET', `/appointments/${booked.body.id}/clinical`)).status, 403);
});

test('the clinician reads the private note, but not for a patient outside their care', async () => {
  const booked = await book();
  assert.equal((await call<ClinicalView>('priya', 'GET', `/appointments/${booked.body.id}/clinical`)).body.privateNote, NOTE);
  const schedule = await call<Schedule>('joanna', 'GET', '/schedule?date=2027-01-07');
  const colleague = schedule.body.appointments.find((a) => a.clinicianId !== schedule.body.clinicians[0]!.id)!;
  assert.equal((await call('priya', 'GET', `/appointments/${colleague.id}/clinical`)).status, 404);
});

test('another clinic\'s appointment looks as if it does not exist to staff, but the patient sees both', async () => {
  await book();
  const mine = await call<PatientAppointment[]>('amara', 'GET', '/patient/appointments');
  assert.deepEqual(mine.body.map((a) => a.clinicName), ['Harbour Street Clinic', 'Riverside Physio']);
  const elsewhere = mine.body[1]!;
  assert.equal((await call('joanna', 'POST', `/appointments/${elsewhere.id}/cancel`, { expectedVersion: 1 })).status, 404);
});

test('only one of two people booking the same time at once gets it', async () => {
  const slot = await freeSlot();
  const results = await Promise.all(['amara', 'ben'].map((who) => call(who, 'POST', '/patient/appointments', booking(slot.id))));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.equal(results.find((r) => r.status === 409)!.body.code, 'slot_taken');
});

test('retrying a booking with the same key does not book twice', async () => {
  const slot = await freeSlot();
  const key = randomUUID();
  const first = await call<PatientAppointment>('amara', 'POST', '/patient/appointments', booking(slot.id), key);
  const second = await call<PatientAppointment>('amara', 'POST', '/patient/appointments', booking(slot.id), key);
  assert.equal(second.status, 201);
  assert.equal(second.body.id, first.body.id);
});

test('a patient cannot move somebody else\'s appointment', async () => {
  const booked = await book('ben');
  const reply = await call('amara', 'POST', `/patient/appointments/${booked.body.id}/move`, { slotId: (await freeSlot()).id, expectedVersion: 1 });
  assert.equal(reply.status, 404);
});

test('a change based on an old version is refused', async () => {
  const { id } = (await book()).body;
  assert.equal((await call('joanna', 'POST', `/appointments/${id}/arrive`, { expectedVersion: 1 })).status, 200);
  assert.equal((await call('joanna', 'POST', `/appointments/${id}/cancel`, { expectedVersion: 1 })).body.code, 'changed_elsewhere');
});

test('a signed note cannot be changed', async () => {
  const { id } = (await book()).body;
  await call('priya', 'POST', `/appointments/${id}/consultation/start`);
  const signed = await call<ClinicalView>('priya', 'POST', `/appointments/${id}/consultation/sign`, { text: 'Reviewed.', expectedVersion: 1 });
  assert.equal(signed.body.note?.signedBy, 'Dr Priya Shah');
  assert.equal((await call('priya', 'PUT', `/appointments/${id}/consultation/note`, { text: 'Changed', expectedVersion: 2 })).body.code, 'wrong_state');
});

test('times allow for British Summer Time, and closed days are skipped', () => {
  assert.equal(toInstant('2027-01-07', '10:20'), '2027-01-07T10:20:00.000Z');
  assert.equal(toInstant('2027-07-07', '10:20'), '2027-07-07T09:20:00.000Z');
  assert.deepEqual(openDays('2027-01-07', 3), ['2027-01-07', '2027-01-08', '2027-01-11']);
});
