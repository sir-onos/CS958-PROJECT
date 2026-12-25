'use client';
import { useState } from 'react';
import type { Availability } from '@/lib/api';
import { dayNumber, fullDate, longDay, monthAndYear, timeOf, weekday } from '@/lib/dates';
import { cx } from '@/ui';
import styles from './booking.module.css';

export interface PickedTime { slotId: string; startsAt: string; date: string; clinicianName: string; timeZone: string }

export function TimePicker({ availability, picked, onPick }: { availability: Availability; picked: PickedTime | null; onPick: (time: PickedTime) => void }) {
  const { days, timeZone, slotMinutes } = availability;
  // Open on the day already picked, or else the first day with a free time.
  const [chosenDate, setDate] = useState(picked?.date ?? days.find((d) => d.clinicians.some((c) => c.slots.length))?.date ?? days[0]?.date);
  const day = days.find((d) => d.date === chosenDate) ?? days[0];
  if (!day) return <p>There are no times to book online. Please call the clinic.</p>;
  return (
    <div className={styles.picker}>
      <div role="group" aria-label="Day">
        <div className={styles.month}>{monthAndYear(day.date)}</div>
        <div className={styles.days}>
          {days.map((d) => (
            <button key={d.date} type="button" className={cx(styles.choice, styles.day)} aria-pressed={d === day} aria-label={longDay(d.date)} onClick={() => setDate(d.date)}>
              <span>{weekday(d.date)}</span><strong>{dayNumber(d.date)}</strong>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.clinicians}>
        {day.clinicians.map((c) => (
          <section key={c.clinicianId} aria-labelledby={`c-${c.clinicianId}`}>
            <h2 id={`c-${c.clinicianId}`}>{c.name}</h2>
            <p className={styles.muted}>{c.role}{c.lastSeenOn && `, you last met on ${fullDate(c.lastSeenOn)}`}</p>
            {c.slots.length === 0 && <p>No times left on this day.</p>}
            <div className={styles.slots}>
              {c.slots.map((s) => (
                <button
                  key={s.id} type="button" className={styles.choice} aria-pressed={picked?.slotId === s.id}
                  aria-label={`${timeOf(s.startsAt, timeZone)} with ${c.name}`}
                  onClick={() => onPick({ slotId: s.id, startsAt: s.startsAt, date: day.date, clinicianName: c.name, timeZone })}
                >{timeOf(s.startsAt, timeZone)}</button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className={styles.muted}>Appointments last {slotMinutes} minutes.</p>
    </div>
  );
}
