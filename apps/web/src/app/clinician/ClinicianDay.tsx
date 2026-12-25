'use client';
import { useRef, useState } from 'react';
import useSWR from 'swr';
import { listMyClinicalDay } from '@/lib/api';
import { longDay, timeOf } from '@/lib/dates';
import { CHANNEL, KIND, STATUS } from '@/lib/words';
import { LoadFailed, Message, cx } from '@/ui';
import { DateNav } from '@/ui/DateNav';
import { PatientRecord } from './PatientRecord';
import styles from './clinician.module.css';

export function ClinicianDay({ today, timeZone }: { today: string; timeZone: string }) {
  const [date, setDate] = useState(today);
  // Nothing opens by itself, because opening a record is something the clinic must be able to account for.
  const [open, setOpen] = useState<{ id: string; visit: number } | null>(null);
  // Set by the note editor. Leaving waits for the draft to save, and stays put if it can't.
  const saveDraftRef = useRef<(() => Promise<boolean>) | null>(null);
  const leaveFor = async (next: () => void) => { if ((await saveDraftRef.current?.()) !== false) next(); };
  const { data, error, mutate } = useSWR(['my-day', date], async ([, day]) => (await listMyClinicalDay({ query: { date: day } })).data, { refreshInterval: 10_000 });
  return (
    <div className={styles.page}>
      <nav className={styles.day} aria-label="Your patients">
        <h2>Your day, {longDay(date)}</h2>
        <DateNav date={date} today={today} onChange={(d) => leaveFor(() => { setDate(d); setOpen(null); })} />
        {error && !data && <LoadFailed retry={() => mutate()} />}
        {error && data && <Message tone="attention" title="This list may be out of date" alert />}
        {!data && !error && <p role="status">Loading</p>}
        {data?.length === 0 && <p>You have no appointments on this day.</p>}
        <ul>
          {data?.map((a) => (
            <li key={a.id}>
              <button type="button" className={cx(styles.patient, a.status === 'seen' && styles.seen)} aria-current={a.id === open?.id ? 'true' : undefined}
                onClick={() => { if (a.id !== open?.id) void leaveFor(() => setOpen({ id: a.id, visit: (open?.visit ?? 0) + 1 })); }}>
                <strong>{timeOf(a.startsAt, timeZone)}</strong>
                <span><strong>{a.patient.name}</strong>{a.status === 'booked' ? `${KIND[a.kind]}, ${CHANNEL[a.channel].toLowerCase()}` : a.status === 'in_consultation' ? 'In progress' : STATUS[a.status]}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <main id="main" className={styles.main}>
        {open ? <PatientRecord key={open.visit} id={open.id} visit={open.visit} today={today} date={date} timeZone={timeZone} saveDraftRef={saveDraftRef} onChange={() => mutate()} />
          : <><h1>Choose a patient</h1><p>Open an appointment from your list to see the patient&apos;s record.</p></>}
      </main>
    </div>
  );
}
