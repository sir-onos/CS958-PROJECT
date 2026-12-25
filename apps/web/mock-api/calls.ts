/** The video call for an appointment: who may join, which supplier carries it, and what happens when one fails. */
import { randomBytes, randomUUID } from 'node:crypto';
import type { Call as CallView, SwitchCallRequest } from '../src/api/generated/types.gen.ts';
import { byId, changedElsewhere, inMyCare, notFound, ok, wrongState, type Call, type Reply } from './handlers.ts';
import type { Appointment, CallRecord } from './seed.ts';
import type { Role, VideoSupplier } from './video/supplier.ts';

/** The appointment's own patient, or the clinician looking after them. To anyone else it does not exist. */
function participant(call: Call): { appointment: Appointment; role: Role } {
  const { state, caller, params } = call;
  const mine = state.appointments.find((a) => a.id === params.appointmentId && byId(state.patients, a.patientId).personId === caller.personId);
  if (mine) return { appointment: mine, role: 'patient' };
  if (!caller.staff) throw notFound();
  return { appointment: inMyCare(call, 'clinical_record.write'), role: 'clinician' };
}

function inProgress(a: Appointment) {
  if (a.channel !== 'video' || a.status !== 'in_consultation') throw wrongState('This is not a video consultation in progress');
}

function view({ state, video }: Call, a: Appointment): Reply {
  const record = state.calls.get(a.id);
  const clinic = byId(state.clinics, a.clinicId);
  const body: CallView = {
    status: record?.open ? 'open' : record || ['seen', 'cancelled'].includes(a.status) ? 'ended' : 'waiting',
    route: record && !record.supplierId ? 'phone' : 'video',
    attempt: record?.attempt ?? 0,
    moreVideoServices: video.some((s) => !record?.tried.includes(s.id)),
    clinicianName: byId(state.clinicians, byId(state.slots, a.slotId).clinicianId).name,
    clinicPhone: clinic.phone, patientPhone: byId(state.patients, a.patientId).phone,
  };
  return ok(body);
}

/** The first supplier that is working and has not been tried in this call. */
async function nextSupplier(video: VideoSupplier[], tried: string[]) {
  for (const supplier of video) if (!tried.includes(supplier.id) && await supplier.isUp()) return supplier;
  return null;
}

const attemptOn = (supplier: VideoSupplier | null, attempt: number, tried: string[]): CallRecord =>
  ({
    open: true, attempt, room: randomUUID(), encryptionKey: randomBytes(32).toString('base64'),
    supplierId: supplier?.id ?? null, tried: supplier ? [...tried, supplier.id] : tried,
  });

/** Closes the supplier's room without waiting, because a supplier that is down may never answer. */
function closeRoom({ video }: Call, record: CallRecord) {
  video.find((s) => s.id === record.supplierId)?.close(record.room).catch(() => console.warn('A video room could not be closed'));
}

export function hangUp(call: Call, appointmentId: string) {
  const record = call.state.calls.get(appointmentId);
  if (!record?.open) return;
  record.open = false;
  closeRoom(call, record);
}

export const callHandlers: Record<string, (call: Call) => Reply | Promise<Reply>> = {
  getCall: (call) => view(call, participant(call).appointment),

  openCall: async (call) => {
    const a = inMyCare(call, 'clinical_record.write');
    inProgress(a);
    const before = call.state.calls.get(a.id);
    if (before?.open) return view(call, a);
    const supplier = await nextSupplier(call.video, []);
    // Checked again, because things can change while suppliers are being asked.
    inProgress(a);
    if (call.state.calls.get(a.id) === before) call.state.calls.set(a.id, attemptOn(supplier, (before?.attempt ?? 0) + 1, []));
    return view(call, a);
  },

  joinCall: async (call) => {
    const { appointment, role } = participant(call);
    const record = call.state.calls.get(appointment.id);
    const supplier = record?.open && call.video.find((s) => s.id === record.supplierId);
    if (!supplier) throw wrongState('There is no video call to join');
    return ok(await supplier.join(record, role));
  },

  switchCall: async (call) => {
    const a = inMyCare(call, 'clinical_record.write');
    const { fromAttempt, to } = call.body as SwitchCallRequest;
    const current = () => {
      const record = call.state.calls.get(a.id);
      if (!record?.open) throw wrongState('The call is not open');
      if (record.attempt !== fromAttempt) throw changedElsewhere();
      return record;
    };
    const { tried } = current();
    const supplier = to === 'video' ? await nextSupplier(call.video, tried) : null;
    const old = current();
    call.state.calls.set(a.id, attemptOn(supplier, old.attempt + 1, old.tried));
    closeRoom(call, old);
    return view(call, a);
  },

  endCall: (call) => {
    const a = inMyCare(call, 'clinical_record.write');
    hangUp(call, a.id);
    return view(call, a);
  },
};
