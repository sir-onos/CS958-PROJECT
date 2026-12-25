/** Made-up people and appointments. Phone numbers come from Ofcom's range for drama. */
import type { Allergy, AppointmentKind, AppointmentStatus, Channel, Visit } from '../src/api/generated/types.gen.ts';
import { addDays, openDays, toInstant } from './clock.ts';

export interface Clinic { id: string; name: string; phone: string; onlineBooking: boolean }
export interface Clinician { id: string; clinicId: string; name: string; role: string; onlineBooking: boolean }
export interface Patient {
  /** One record per clinic. `personId` links records to a login, as in ADR-002 section 2. */
  id: string; clinicId: string; personId: string | null; name: string; dateOfBirth: string; phone: string;
  clinicNumber: string; allergies: Allergy[]; visits: Visit[];
}
export interface Slot { id: string; clinicId: string; clinicianId: string; date: string; startsAt: string }
export interface Note { text: string; version: number; signedAt: string | null; signedBy: string | null }
export interface Appointment {
  id: string; version: number; clinicId: string; slotId: string; patientId: string; status: AppointmentStatus;
  kind: AppointmentKind; channel: Channel; bookedOnline: boolean; bookedOn: string;
  privateNote: string | null; note: Note | null;
}
export interface CallRecord {
  open: boolean; attempt: number;
  /** A new random name for each attempt, so an old pass never opens the new room. */
  room: string;
  encryptionKey: string;
  /** The supplier carrying the call, or null when it is on the phone. */
  supplierId: string | null;
  /** Suppliers already used in this call, so that moving on never goes back to one that failed. */
  tried: string[];
}
export interface Caller {
  displayName: string; personId: string; isPatient: boolean;
  staff: { clinicId: string; permissions: string[]; clinicianId: string | null } | null;
}
export interface State {
  today: string; clinics: Clinic[]; clinicians: Clinician[]; patients: Patient[]; slots: Slot[];
  appointments: Appointment[]; bookings: Map<string, { body: string; appointmentId: string }>;
  /** By appointment. No entry until the clinician first starts a call. */
  calls: Map<string, CallRecord>;
}

const uuid = (group: number, n: number) =>
  `${group.toString(16).padStart(8, '0')}-0000-4000-8000-${n.toString(16).padStart(12, '0')}`;

export const HARBOUR = uuid(1, 1);
const RIVERSIDE = uuid(1, 2);
const [SHAH, ADEYEMI, WARD, REID] = [1, 2, 3, 4].map((n) => uuid(2, n)) as [string, string, string, string];
const [AMARA, JOANNA, PRIYA, BEN] = [1, 2, 3, 4].map((n) => uuid(3, n)) as [string, string, string, string];

/** Stands in for real sign-in, which is not chosen yet. The permission codes match identity.permission. */
export const CALLERS: Record<string, Caller> = {
  'demo-amara': { displayName: 'Amara Okafor', personId: AMARA, isPatient: true, staff: null },
  'demo-ben': { displayName: 'Ben Carter', personId: BEN, isPatient: true, staff: null },
  'demo-joanna': {
    displayName: 'Joanna Reeve', personId: JOANNA, isPatient: false,
    staff: { clinicId: HARBOUR, clinicianId: null, permissions: ['patient.read', 'patient.register', 'appointment.read', 'appointment.book'] },
  },
  'demo-priya': {
    displayName: 'Dr Priya Shah', personId: PRIYA, isPatient: false,
    staff: { clinicId: HARBOUR, clinicianId: SHAH, permissions: ['patient.read', 'appointment.read', 'clinical_record.read', 'clinical_record.write'] },
  },
};

const TIMES = ['09:00', '09:20', '09:40', '10:00', '10:20', '10:40', '11:00', '11:20', '11:40'];

type Row = [time: string, clinicianId: string, name: string, born: string, kind: AppointmentKind, channel: Channel, status: AppointmentStatus];
const TODAY: Row[] = [
  ['09:00', SHAH, 'Daniel Price', '1958-05-03', 'routine', 'in_person', 'seen'],
  ['09:20', SHAH, 'Mei Lin Chen', '1979-10-21', 'follow_up', 'phone', 'seen'],
  ['10:00', SHAH, 'Samuel Osei', '1988-06-09', 'new_problem', 'in_person', 'seen'],
  ['10:40', SHAH, 'Ruth Kelly', '1965-01-30', 'routine', 'in_person', 'booked'],
  ['11:20', SHAH, 'Joseph Grant', '1971-07-17', 'follow_up', 'video', 'booked'],
  ['09:20', ADEYEMI, 'Grace Bello', '1996-02-02', 'new_problem', 'phone', 'seen'],
  ['09:40', ADEYEMI, 'Liam Murphy', '1983-08-25', 'routine', 'in_person', 'seen'],
  ['10:20', ADEYEMI, 'Hannah Cole', '1990-11-11', 'follow_up', 'in_person', 'arrived'],
  ['10:40', ADEYEMI, 'Farid Aziz', '1969-04-06', 'new_problem', 'video', 'booked'],
  ['11:20', ADEYEMI, 'Olu Martins', '1954-09-19', 'routine', 'in_person', 'booked'],
  ['09:00', WARD, 'Kofi Mensah', '1976-12-28', 'routine', 'in_person', 'seen'],
  ['09:40', WARD, 'Isla Reid', '2001-05-14', 'routine', 'in_person', 'seen'],
  ['10:00', WARD, 'Peter Nowak', '1962-03-08', 'follow_up', 'in_person', 'in_consultation'],
  ['10:40', WARD, 'Sana Iqbal', '1987-06-23', 'routine', 'in_person', 'booked'],
  ['11:00', WARD, 'George Hill', '1949-10-05', 'follow_up', 'phone', 'booked'],
];

export function createState(today: string): State {
  const state: State = {
    today,
    clinics: [
      { id: HARBOUR, name: 'Harbour Street Clinic', phone: '020 7946 0182', onlineBooking: true },
      { id: RIVERSIDE, name: 'Riverside Physio', phone: '020 7946 0190', onlineBooking: false },
    ],
    clinicians: [
      { id: SHAH, clinicId: HARBOUR, name: 'Dr Priya Shah', role: 'GP', onlineBooking: true },
      { id: ADEYEMI, clinicId: HARBOUR, name: 'Dr Tom Adeyemi', role: 'GP', onlineBooking: true },
      { id: WARD, clinicId: HARBOUR, name: 'Ellie Ward', role: 'Practice nurse', onlineBooking: false },
      { id: REID, clinicId: RIVERSIDE, name: 'Marcus Reid', role: 'Physiotherapist', onlineBooking: false },
    ],
    patients: [
      {
        id: uuid(4, 1), clinicId: HARBOUR, personId: AMARA, name: 'Amara Okafor', dateOfBirth: '1992-03-12', phone: '020 7946 0105', clinicNumber: 'HS-20417',
        allergies: [{ substance: 'Penicillin', reaction: 'Rash', recordedOn: addDays(today, -1242) }],
        visits: [
          { on: addDays(today, -35), clinicianName: 'Dr Priya Shah', summary: 'Migraine. Started a preventive tablet. Review in five weeks.' },
          { on: addDays(today, -1242), clinicianName: 'Dr Tom Adeyemi', summary: 'Rash after penicillin. Allergy recorded.' },
        ],
      },
      { id: uuid(4, 2), clinicId: RIVERSIDE, personId: AMARA, name: 'Amara Okafor', dateOfBirth: '1992-03-12', phone: '020 7946 0105', clinicNumber: 'RP-0031', allergies: [], visits: [] },
      { id: uuid(4, 3), clinicId: HARBOUR, personId: BEN, name: 'Ben Carter', dateOfBirth: '1985-07-02', phone: '020 7946 0106', clinicNumber: 'HS-20418', allergies: [], visits: [] },
    ],
    slots: [], appointments: [], bookings: new Map(), calls: new Map(),
  };

  const add = (slot: Slot, patientId: string, kind: AppointmentKind, channel: Channel, status: AppointmentStatus) =>
    state.appointments.push({
      id: uuid(6, state.appointments.length + 1), version: 1, clinicId: slot.clinicId, slotId: slot.id, patientId, kind, channel, status,
      bookedOnline: false, bookedOn: addDays(today, -7), privateNote: null, note: null,
    });

  for (const date of openDays(today, 10))
    for (const clinicianId of [SHAH, ADEYEMI, WARD])
      for (const time of TIMES)
        state.slots.push({ id: uuid(5, state.slots.length + 1), clinicId: HARBOUR, clinicianId, date, startsAt: toInstant(date, time) });

  TODAY.forEach(([time, clinicianId, name, dateOfBirth, kind, channel, status], n) => {
    const patient: Patient = {
      id: uuid(4, 100 + n), clinicId: HARBOUR, personId: null, name, dateOfBirth, phone: `020 7946 0${120 + n}`,
      clinicNumber: `HS-${20100 + n}`, allergies: [], visits: [],
    };
    state.patients.push(patient);
    add(state.slots.find((s) => s.clinicianId === clinicianId && s.startsAt === toInstant(today, time))!, patient.id, kind, channel, status);
    // Later days reuse the same people, so that no day is empty.
    const later = state.slots.filter((s) => s.date !== today)[n * 9 + (n % 5)];
    if (later) add(later, patient.id, 'follow_up', channel, 'booked');
  });

  // Amara's appointment at another clinic. Harbour Street staff must never see it.
  const elsewhere = { id: uuid(5, 9001), clinicId: RIVERSIDE, clinicianId: REID, date: addDays(today, 12), startsAt: toInstant(addDays(today, 12), '14:30') };
  state.slots.push(elsewhere);
  add(elsewhere, uuid(4, 2), 'follow_up', 'in_person', 'booked');
  return state;
}
