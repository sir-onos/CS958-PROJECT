'use client';
import { useId, useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import {
  cancelAppointment, getSchedule, markArrived, moveAppointment, problemCode, type ScheduleSlot, type ScheduledAppointment,
} from '@/lib/api';
import { fullDate, longDay, shortDate, timeOf } from '@/lib/dates';
import { CHANNEL, KIND, STATUS } from '@/lib/words';
import { LoadFailed, Message, cx, ui } from '@/ui';
import { DateNav } from '@/ui/DateNav';
import styles from './reception.module.css';

export function Day({ today }: { today: string }) {
  const id = useId();
  const { mutate: refresh } = useSWRConfig();
  const [date, setDate] = useState(today);
  const [find, setFind] = useState('');
  const [picked, setPicked] = useState<ScheduledAppointment | null>(null);
  const [mode, setMode] = useState<'view' | 'move' | 'cancel'>('view');
  const [said, setSaid] = useState<{ text: string; failed?: boolean } | null>(null);
  const [sending, setSending] = useState(false);
  // Checks for new bookings every 10 seconds.
  const { data, error, mutate } = useSWR(['schedule', date], async ([, day]) => (await getSchedule({ query: { date: day } })).data,
    { refreshInterval: 10_000, keepPreviousData: false });

  const timeZone = data?.timeZone ?? 'Europe/London';
  // Prefer the freshest copy. While moving to another day, the appointment is not on the day shown.
  const selected = data?.appointments.find((a) => a.id === picked?.id) ?? (mode === 'move' ? picked : null);
  const clinicianName = (clinicianId: string) => data?.clinicians.find((c) => c.id === clinicianId)?.name;

  const choose = (a: ScheduledAppointment) => { setPicked(a); setMode('view'); setSaid(null); };

  // A move can touch two days, so every day already loaded is fetched again.
  const refreshDays = () => refresh((key) => Array.isArray(key) && key[0] === 'schedule');

  async function change(action: () => Promise<{ data: ScheduledAppointment }>, done: (a: ScheduledAppointment) => string) {
    if (sending) return;
    setSending(true);
    setSaid(null);
    try {
      const { data: updated } = await action();
      await refreshDays();
      setPicked(updated.status === 'cancelled' ? null : updated);
      setMode('view');
      setSaid({ text: done(updated) });
    } catch (e) {
      const code = problemCode(e);
      await refreshDays();
      setSaid({
        failed: true,
        text: code === 'slot_taken' ? 'That time has just been taken. Choose another.'
          : code === 'changed_elsewhere' || code === 'wrong_state' || code === 'not_found' ? 'This appointment was changed by someone else. Nothing was saved. Check it and try again.'
            : 'That didn\'t save. Please try again.',
      });
    } finally {
      setSending(false);
    }
  }
  const versioned = (a: ScheduledAppointment) => ({ path: { appointmentId: a.id }, body: { expectedVersion: a.version } });
  const moveTo = (slot: ScheduleSlot) => selected && change(
    () => moveAppointment({ path: { appointmentId: selected.id }, body: { slotId: slot.id, expectedVersion: selected.version } }),
    (a) => `${a.patient.name} moved to ${timeOf(a.startsAt, timeZone)} on ${longDay(date)}.`);

  const count = (status: ScheduledAppointment['status']) => data?.appointments.filter((a) => a.status === status).length ?? 0;
  const times = [...new Set(data?.slots.map((s) => s.startsAt))].sort();
  const search = find.trim().toLowerCase();

  return (
    <main id="main" className={styles.page}>
      <div className={styles.top}>
        <div>
          <h1>{longDay(date)}</h1>
          <p className={ui.muted}>{data && `${data.appointments.length} appointments, ${count('seen')} seen, ${count('booked')} still to come`}</p>
        </div>
        <DateNav date={date} today={today} onChange={(d) => { setDate(d); setSaid(null); if (mode !== 'move') { setPicked(null); setMode('view'); } }} />
        <div className={styles.find}>
          <label htmlFor={`${id}-find`}>Find a patient on this day</label>
          <input id={`${id}-find`} type="search" autoComplete="off" value={find} onChange={(e) => setFind(e.target.value)} />
        </div>
      </div>

      {error && data && <Message tone="attention" title="This may be out of date" alert>We can&apos;t reach the server. Still trying.</Message>}
      {mode === 'move' && selected && (
        <div className={cx(ui.message, ui.attention, styles.moving)} role="status">
          <strong>Choose a free time for {selected.patient.name}. You can change the day.</strong>
          <button type="button" className={cx(ui.button, ui.secondary)} onClick={() => setMode('view')}>Keep the current time</button>
        </div>
      )}
      {said && <p role={said.failed ? 'alert' : 'status'} className={said.failed ? ui.error : styles.done}>{said.text}</p>}
      {error && !data && <LoadFailed retry={() => mutate()} />}
      {!data && !error && <p role="status">Loading the day</p>}

      {data && (
        <div className={styles.columns}>
          {data.slots.length === 0 ? <p>There are no appointment times on this day.</p> : (
            <div className={styles.scroll} tabIndex={0} role="region" aria-label="Schedule">
              <table className={styles.schedule}>
                <thead>
                  <tr>
                    <th scope="col"><span className={styles.hidden}>Time</span></th>
                    {data.clinicians.map((c) => <th key={c.id} scope="col">{c.name}<span>{c.role}</span></th>)}
                  </tr>
                </thead>
                <tbody>
                  {times.map((startsAt) => (
                    <tr key={startsAt}>
                      <th scope="row">{timeOf(startsAt, timeZone)}</th>
                      {data.clinicians.map((c) => {
                        const slot = data.slots.find((s) => s.clinicianId === c.id && s.startsAt === startsAt);
                        const a = data.appointments.find((x) => x.slotId === slot?.id);
                        if (a) {
                          const missed = search && !a.patient.name.toLowerCase().includes(search);
                          return (
                            <td key={c.id}>
                              <button type="button" className={cx(styles.appointment, styles[a.status], missed && styles.missed)} aria-pressed={a.id === selected?.id} onClick={() => choose(a)}>
                                <strong>{a.patient.name}</strong>
                                <span>{a.status === 'booked' ? `${KIND[a.kind]}, ${CHANNEL[a.channel].toLowerCase()}` : STATUS[a.status]}</span>
                              </button>
                            </td>
                          );
                        }
                        if (slot?.free && mode === 'move') {
                          return (
                            <td key={c.id}>
                              <button type="button" className={styles.target} disabled={sending} aria-label={`Move to ${timeOf(startsAt, timeZone)} with ${c.name}`} onClick={() => moveTo(slot)}>
                                Move to {timeOf(startsAt, timeZone)}
                              </button>
                            </td>
                          );
                        }
                        return <td key={c.id}><div className={styles.empty}>{slot?.free ? 'Free' : slot ? 'Not used' : ''}</div></td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <aside className={styles.panel} aria-label="Selected appointment">
            {!selected ? <p>Choose an appointment to see its details.</p> : (
              <>
                <div>
                  <h2>{selected.patient.name}</h2>
                  <p>{timeOf(selected.startsAt, timeZone)} with {clinicianName(selected.clinicianId)}</p>
                </div>
                <dl>
                  <dt>Status</dt><dd><strong>{STATUS[selected.status]}</strong></dd>
                  <dt>Kind</dt><dd>{KIND[selected.kind]}</dd>
                  <dt>How</dt><dd>{CHANNEL[selected.channel]}</dd>
                  <dt>Born</dt><dd>{fullDate(selected.patient.dateOfBirth)}</dd>
                  <dt>Phone</dt><dd>{selected.patient.phone}</dd>
                  <dt>Booked</dt><dd>{selected.bookedOnline ? 'Online' : 'By the clinic'}, {shortDate(selected.bookedOn)}</dd>
                </dl>
                <p className={styles.private}>Anything the patient writes about their health goes to their clinician only.</p>
                {mode === 'view' && (
                  <div className={styles.actions}>
                    {selected.status === 'booked' && selected.channel === 'in_person' && date === today && (
                      <button type="button" className={ui.button} disabled={sending} onClick={() => change(() => markArrived(versioned(selected)), (a) => `${a.patient.name} marked as arrived.`)}>Mark as arrived</button>
                    )}
                    {selected.status === 'booked' && <button type="button" className={cx(ui.button, ui.secondary)} onClick={() => { setMode('move'); setPicked(selected); setSaid(null); }}>Move</button>}
                    {['booked', 'arrived'].includes(selected.status) && <button type="button" className={cx(ui.button, ui.dangerSecondary)} onClick={() => { setMode('cancel'); setSaid(null); }}>Cancel appointment</button>}
                  </div>
                )}
                {mode === 'cancel' && (
                  <div className={styles.actions} role="group" aria-label="Confirm cancellation">
                    <p><strong>Cancel this appointment?</strong> The app doesn&apos;t tell patients yet, so please let them know.</p>
                    <button type="button" className={cx(ui.button, ui.danger)} disabled={sending} onClick={() => change(() => cancelAppointment(versioned(selected)), (a) => `${a.patient.name}'s appointment is cancelled.`)}>Yes, cancel it</button>
                    <button type="button" className={cx(ui.button, ui.secondary)} onClick={() => setMode('view')}>Keep it</button>
                  </div>
                )}
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
