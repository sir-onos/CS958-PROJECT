'use client';
import Link from 'next/link';
import useSWR from 'swr';
import { listMyAppointments } from '@/lib/api';
import { dayNumber, dayOf, month, timeOf, weekday } from '@/lib/dates';
import { CHANNEL } from '@/lib/words';
import { LoadFailed, cx, ui } from '@/ui';
import styles from './patient.module.css';

export function Appointments({ today }: { today: string }) {
  const { data, error, mutate } = useSWR('my-appointments', async () => (await listMyAppointments()).data);
  return (
    <section className={styles.appointments} aria-labelledby="appointments">
      <h2 id="appointments">Your appointments</h2>
      {error && !data && <LoadFailed retry={() => mutate()} />}
      {!data && !error && <p role="status">Loading your appointments</p>}
      {data?.length === 0 && <p>You have no appointments booked.</p>}
      {!!data?.length && (
        <ul className={styles.list}>
          {data.map((a) => {
            const date = dayOf(a.startsAt, a.timeZone);
            return (
              <li key={a.id} className={styles.appointment}>
                <div className={styles.date}><span>{weekday(date)}</span><strong>{dayNumber(date)}</strong><span>{month(date)}</span></div>
                <div className={styles.details}>
                  <h3>{timeOf(a.startsAt, a.timeZone)}, {CHANNEL[a.channel].toLowerCase()}</h3>
                  <div>{a.clinicianName}</div>
                  <div className={styles.muted}>{a.clinicName}</div>
                </div>
                {a.channel === 'video' && date === today && <Link href={`/patient/appointments/${a.id}/call`} className={cx(ui.button, styles.join)}>Go to video call</Link>}
                {a.canMove && <Link href={`/patient/appointments/${a.id}/move`} className={styles.change}>Change the time</Link>}
              </li>
            );
          })}
        </ul>
      )}
      <p className={styles.muted}>You see appointments from all your clinics here. Each clinic sees only its own.</p>
    </section>
  );
}
