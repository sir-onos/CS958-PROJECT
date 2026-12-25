'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { getAvailability, listMyAppointments, moveMyAppointment, problemCode } from '@/lib/api';
import { dayOf, longDay, timeOf } from '@/lib/dates';
import { LoadFailed, cx, ui } from '@/ui';
import styles from '../../../booking.module.css';
import { TimePicker, type PickedTime } from '../../../TimePicker';

export function Move({ id }: { id: string }) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [picked, setPicked] = useState<PickedTime | null>(null);
  const [problem, setProblem] = useState('');
  const [sending, setSending] = useState(false);
  const mine = useSWR('my-appointments', async () => (await listMyAppointments()).data);
  const appointment = mine.data?.find((a) => a.id === id && a.canMove);
  const times = useSWR(appointment && ['availability', appointment.clinicId], async ([, clinicId]) => (await getAvailability({ path: { clinicId } })).data);

  async function move() {
    if (!appointment || sending) return;
    if (!picked) return setProblem('Choose a new time');
    setSending(true);
    try {
      await moveMyAppointment({ path: { appointmentId: id }, body: { slotId: picked.slotId, expectedVersion: appointment.version } });
      await mutate('my-appointments');
      router.push('/patient');
    } catch (error) {
      const code = problemCode(error);
      setPicked(null);
      setProblem(code === 'slot_taken' ? 'That time has just been taken. Please choose another.'
        : code === 'changed_elsewhere' || code === 'wrong_state' ? 'Your appointment has changed. Check it below, then choose again.'
          : 'We couldn\'t change the time. Please try again.');
      await Promise.all([mine.mutate(), times.mutate()]);
    } finally {
      setSending(false);
    }
  }

  const failed = (mine.error && !mine.data) || (times.error && !times.data);
  return (
    <main id="main" className={styles.layout}>
      <div className={styles.step}>
        <Link href="/patient">Back</Link>
        <h1>Change the time</h1>
        {failed && <LoadFailed retry={() => { void mine.mutate(); void times.mutate(); }} />}
        {!mine.data && !failed && <p role="status">Loading</p>}
        {mine.data && !appointment && <p>This appointment can&apos;t be changed online. Please call the clinic.</p>}
        {appointment && (
          <>
            <p>Your appointment is on {longDay(dayOf(appointment.startsAt, appointment.timeZone))} at {timeOf(appointment.startsAt, appointment.timeZone)} with {appointment.clinicianName}. You keep it until you choose a new time.</p>
            {times.data && <TimePicker availability={times.data} picked={picked} onPick={(t) => { setPicked(t); setProblem(''); }} />}
            <div className={styles.actions}>
              {problem && <p className={ui.error} role="alert">{problem}</p>}
              <button type="button" className={cx(ui.button)} onClick={move} disabled={sending}>
                {picked ? `Move to ${timeOf(picked.startsAt, picked.timeZone)} on ${longDay(picked.date)}` : 'Move appointment'}
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
