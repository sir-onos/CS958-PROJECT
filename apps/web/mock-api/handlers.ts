/**
 * What each operation in the contract does, against in-memory data.
 * This stands in for the Java API so the screens can be tried. It is not a second backend: it has no
 * database, and nothing here should be carried into the Java code without its own design and tests.
 */
import type {
  BookingRequest, ClinicalView, MoveRequest, NoteRequest, PatientAppointment, Problem, ScheduledAppointment, VersionedRequest,
} from '../src/api/generated/types.gen.ts';
import { callHandlers, hangUp } from './calls.ts';
import { MOCK_TIME, TIME_ZONE, openDays, toInstant } from './clock.ts';
import { randomUUID } from 'node:crypto';
import type { Appointment, Caller, Slot, State } from './seed.ts';
import type { VideoSupplier } from './video/supplier.ts';

export interface Call { state: State; video: VideoSupplier[]; caller: Caller; params: Record<string, string>; body: unknown; idempotencyKey: string }
export interface Reply { status: number; body: unknown }

type Handler = (call: Call) => Reply | Promise<Reply>;

export class Refusal extends Error {
  readonly status: number;
  readonly code: Problem['code'];
  constructor(status: number, code: Problem['code'], title: string) {
    super(title);
    this.status = status;
    this.code = code;
  }
}
export const notFound = () => new Refusal(404, 'not_found', 'Not found');
const slotTaken = () => new Refusal(409, 'slot_taken', 'That time has been taken');
export const changedElsewhere = () => new Refusal(409, 'changed_elsewhere', 'This was changed somewhere else');
export const wrongState = (title: string) => new Refusal(409, 'wrong_state', title);
export const ok = (body: unknown): Reply => ({ status: 200, body });

export function found<T>(value: T | undefined): T {
  if (value === undefined) throw notFound();
  return value;
}
export const byId = <T extends { id: string }>(items: T[], id: string | undefined): T => found(items.find((i) => i.id === id));

function staffWith(caller: Caller, permission: string) {
  if (!caller.staff?.permissions.includes(permission)) throw new Refusal(403, 'not_allowed', 'You are not allowed to do this');
  return caller.staff;
}
function patientOnly(caller: Caller) {
  if (!caller.isPatient) throw new Refusal(403, 'not_allowed', 'Only patients can do this');
}

const isPast = (state: State, slot: Slot) => slot.startsAt < toInstant(state.today, MOCK_TIME);
const isFree = (state: State, slot: Slot) =>
  !isPast(state, slot) && !state.appointments.some((a) => a.slotId === slot.id && a.status !== 'cancelled');

function toScheduled(state: State, a: Appointment): ScheduledAppointment {
  const slot = byId(state.slots, a.slotId);
  const { name, dateOfBirth, phone } = byId(state.patients, a.patientId);
  return {
    id: a.id, version: a.version, slotId: slot.id, clinicianId: slot.clinicianId, startsAt: slot.startsAt, status: a.status, kind: a.kind,
    channel: a.channel, bookedOnline: a.bookedOnline, bookedOn: a.bookedOn, patient: { name, dateOfBirth, phone },
  };
}
function toPatientView(state: State, a: Appointment): PatientAppointment {
  const slot = byId(state.slots, a.slotId);
  const clinic = byId(state.clinics, a.clinicId);
  const clinician = byId(state.clinicians, slot.clinicianId);
  return {
    id: a.id, version: a.version, clinicId: clinic.id, clinicName: clinic.name, timeZone: TIME_ZONE, clinicianName: clinician.name,
    clinicianRole: clinician.role, startsAt: slot.startsAt, kind: a.kind, channel: a.channel,
    canMove: clinic.onlineBooking && a.status === 'booked' && !isPast(state, slot),
  };
}
function toClinicalView(state: State, a: Appointment): ClinicalView {
  const patient = byId(state.patients, a.patientId);
  return {
    appointment: toScheduled(state, a), clinicNumber: patient.clinicNumber, privateNote: a.privateNote, allergies: patient.allergies,
    earlierVisits: patient.visits, otherClinicRecordsShown: false, note: a.note,
  };
}

/** The staff member's own clinic only. Another clinic's appointment looks as if it does not exist. */
const inClinic = (call: Call, clinicId: string) =>
  found(call.state.appointments.find((a) => a.id === call.params.appointmentId && a.clinicId === clinicId));

/** The third check in ADR-002 3.5: a clinician opens only patients in their own care. */
export function inMyCare(call: Call, permission: string) {
  const staff = staffWith(call.caller, permission);
  const appointment = inClinic(call, staff.clinicId);
  if (appointment.status === 'cancelled' || byId(call.state.slots, appointment.slotId).clinicianId !== staff.clinicianId) throw notFound();
  return appointment;
}

function expectVersion(actual: number, expected: number) {
  if (actual !== expected) throw changedElsewhere();
}

function move(state: State, a: Appointment, { slotId, expectedVersion }: MoveRequest) {
  expectVersion(a.version, expectedVersion);
  if (a.status !== 'booked') throw wrongState('Only a booked appointment can be moved');
  const slot = found(state.slots.find((s) => s.id === slotId && s.clinicId === a.clinicId));
  if (!isFree(state, slot)) throw slotTaken();
  a.slotId = slot.id;
  a.version += 1;
}

function writeNote(call: Call, sign: boolean): Reply {
  const { text, expectedVersion } = call.body as NoteRequest;
  const a = inMyCare(call, 'clinical_record.write');
  if (!a.note) throw wrongState('The consultation has not started');
  if (a.note.signedAt) throw wrongState('The note is already signed');
  expectVersion(a.note.version, expectedVersion);
  a.note = { text, version: a.note.version + 1, signedAt: null, signedBy: null };
  if (sign) {
    a.note.signedAt = toInstant(call.state.today, MOCK_TIME);
    a.note.signedBy = call.caller.displayName;
    a.status = 'seen';
    hangUp(call, a.id);
    a.version += 1;
  }
  return ok(toClinicalView(call.state, a));
}

const bySlotTime = (x: { startsAt: string }, y: { startsAt: string }) => x.startsAt.localeCompare(y.startsAt);

export const handlers: Record<string, Handler> = {
  getMe: ({ state, caller }) => ok({
    displayName: caller.displayName, today: state.today, timeZone: TIME_ZONE, isPatient: caller.isPatient,
    staff: caller.staff && { clinicName: byId(state.clinics, caller.staff.clinicId).name, permissions: caller.staff.permissions },
  }),

  listMyClinics: ({ state, caller }) => {
    patientOnly(caller);
    const mine = state.patients.filter((p) => p.personId === caller.personId).map((p) => p.clinicId);
    return ok(state.clinics.filter((c) => mine.includes(c.id)));
  },

  getAvailability: ({ state, caller, params }) => {
    patientOnly(caller);
    const me = found(state.patients.find((p) => p.clinicId === params.clinicId && p.personId === caller.personId));
    const clinicians = state.clinicians.filter((c) => c.clinicId === me.clinicId && c.onlineBooking);
    return ok({
      timeZone: TIME_ZONE, slotMinutes: 20,
      days: openDays(state.today, 5).map((date) => ({
        date,
        clinicians: clinicians.map((c) => ({
          clinicianId: c.id, name: c.name, role: c.role, lastSeenOn: me.visits.find((v) => v.clinicianName === c.name)?.on ?? null,
          slots: state.slots.filter((s) => s.clinicianId === c.id && s.date === date && isFree(state, s)).map(({ id, startsAt }) => ({ id, startsAt })),
        })),
      })),
    });
  },

  listMyAppointments: ({ state, caller }) => {
    patientOnly(caller);
    const mine = state.patients.filter((p) => p.personId === caller.personId).map((p) => p.id);
    return ok(state.appointments
      .filter((a) => mine.includes(a.patientId) && !['cancelled', 'seen'].includes(a.status))
      .map((a) => toPatientView(state, a)).sort(bySlotTime));
  },

  bookAppointment: ({ state, caller, body, idempotencyKey }) => {
    patientOnly(caller);
    const request = body as BookingRequest;
    const key = `${caller.personId}:${idempotencyKey}`;
    const earlier = state.bookings.get(key);
    if (earlier) {
      if (earlier.body !== JSON.stringify(body)) throw new Refusal(400, 'invalid_request', 'This key was used for a different booking');
      return { status: 201, body: toPatientView(state, byId(state.appointments, earlier.appointmentId)) };
    }
    const slot = byId(state.slots, request.slotId);
    const patient = found(state.patients.find((p) => p.clinicId === slot.clinicId && p.personId === caller.personId));
    if (!byId(state.clinicians, slot.clinicianId).onlineBooking) throw notFound();
    if (!isFree(state, slot)) throw slotTaken();
    const appointment: Appointment = {
      id: randomUUID(), version: 1, clinicId: slot.clinicId, slotId: slot.id, patientId: patient.id, status: 'booked', kind: request.kind,
      channel: request.channel, bookedOnline: true, bookedOn: state.today, privateNote: request.privateNote ?? null, note: null,
    };
    state.appointments.push(appointment);
    state.bookings.set(key, { body: JSON.stringify(body), appointmentId: appointment.id });
    return { status: 201, body: toPatientView(state, appointment) };
  },

  moveMyAppointment: ({ state, caller, params, body }) => {
    patientOnly(caller);
    const a = byId(state.appointments, params.appointmentId);
    if (byId(state.patients, a.patientId).personId !== caller.personId) throw notFound();
    const target = byId(state.slots, (body as MoveRequest).slotId);
    if (!byId(state.clinicians, target.clinicianId).onlineBooking) throw notFound();
    move(state, a, body as MoveRequest);
    return ok(toPatientView(state, a));
  },

  getSchedule: ({ state, caller, params }) => {
    const { clinicId } = staffWith(caller, 'appointment.read');
    const slots = state.slots.filter((s) => s.clinicId === clinicId && s.date === params.date);
    return ok({
      date: params.date, timeZone: TIME_ZONE,
      clinicians: state.clinicians.filter((c) => c.clinicId === clinicId).map(({ id, name, role }) => ({ id, name, role })),
      slots: slots.map((s) => ({ id: s.id, clinicianId: s.clinicianId, startsAt: s.startsAt, free: isFree(state, s) })),
      appointments: state.appointments
        .filter((a) => a.status !== 'cancelled' && slots.some((s) => s.id === a.slotId)).map((a) => toScheduled(state, a)),
    });
  },

  markArrived: (call) => {
    const a = inClinic(call, staffWith(call.caller, 'appointment.book').clinicId);
    expectVersion(a.version, (call.body as VersionedRequest).expectedVersion);
    if (a.status !== 'booked' || byId(call.state.slots, a.slotId).date !== call.state.today) throw wrongState('Only a booked appointment today can be marked as arrived');
    a.status = 'arrived';
    a.version += 1;
    return ok(toScheduled(call.state, a));
  },

  moveAppointment: (call) => {
    const a = inClinic(call, staffWith(call.caller, 'appointment.book').clinicId);
    move(call.state, a, call.body as MoveRequest);
    return ok(toScheduled(call.state, a));
  },

  cancelAppointment: (call) => {
    const a = inClinic(call, staffWith(call.caller, 'appointment.book').clinicId);
    expectVersion(a.version, (call.body as VersionedRequest).expectedVersion);
    if (!['booked', 'arrived'].includes(a.status)) throw wrongState('This appointment can no longer be cancelled');
    a.status = 'cancelled';
    a.version += 1;
    return ok(toScheduled(call.state, a));
  },

  listMyClinicalDay: ({ state, caller, params }) => {
    const { clinicianId } = staffWith(caller, 'appointment.read');
    return ok(state.appointments.filter((a) => a.status !== 'cancelled').map((a) => toScheduled(state, a))
      .filter((a) => a.clinicianId === clinicianId && byId(state.slots, a.slotId).date === params.date).sort(bySlotTime));
  },

  getClinicalView: (call) => ok(toClinicalView(call.state, inMyCare(call, 'clinical_record.read'))),

  startConsultation: (call) => {
    const a = inMyCare(call, 'clinical_record.write');
    if (a.status === 'in_consultation') return ok(toClinicalView(call.state, a));
    if (a.status === 'seen' || byId(call.state.slots, a.slotId).date !== call.state.today) throw wrongState('This consultation cannot start now');
    a.status = 'in_consultation';
    a.version += 1;
    a.note = { text: '', version: 1, signedAt: null, signedBy: null };
    return ok(toClinicalView(call.state, a));
  },
  saveDraftNote: (call) => writeNote(call, false),
  signNote: (call) => writeNote(call, true),
  ...callHandlers,
};
