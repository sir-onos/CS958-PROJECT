'use client';
import { useState, type RefObject } from 'react';
import useSWR from 'swr';
import { getClinicalView, problemCode, startConsultation, type ClinicalView } from '@/lib/api';
import { ageOn, fullDate, timeOf } from '@/lib/dates';
import { CHANNEL, KIND } from '@/lib/words';
import { LoadFailed, Message, ui } from '@/ui';
import { VideoCall } from '@/video/VideoCall';
import { NoteEditor } from './NoteEditor';
import styles from './clinician.module.css';

interface Props {
  id: string; today: string; date: string; timeZone: string; onChange: () => void;
  /** Goes up each time a record is opened, so that a record is always fetched fresh and never shown from memory. */
  visit: number;
  saveDraftRef: RefObject<(() => Promise<boolean>) | null>;
}

export function PatientRecord({ id, visit, today, date, timeZone, saveDraftRef, onChange }: Props) {
  const [problem, setProblem] = useState('');
  const [starting, setStarting] = useState(false);
  // Not refreshed in the background, so that nothing replaces a note while it is being written.
  const { data, error, mutate } = useSWR(['clinical', id, visit] as const, async ([, appointmentId]) => (await getClinicalView({ path: { appointmentId } })).data,
    { revalidateOnFocus: false, revalidateOnReconnect: false });

  const accept = (view: ClinicalView) => { void mutate(view, { revalidate: false }); onChange(); };
  async function start() {
    setStarting(true);
    setProblem('');
    try {
      accept((await startConsultation({ path: { appointmentId: id } })).data);
    } catch (e) {
      setProblem(problemCode(e) === 'wrong_state' ? 'This consultation can\'t start now. The appointment may have changed.' : 'The consultation didn\'t start. Please try again.');
    } finally {
      setStarting(false);
    }
  }

  if (error && !data) {
    return problemCode(error) === 'not_found'
      ? <Message tone="attention" title="This appointment is no longer yours to open" alert><p>It may have been moved or cancelled.</p></Message>
      : <LoadFailed retry={() => mutate()} />;
  }
  if (!data) return <p role="status">Opening the record</p>;
  const { appointment: a, note } = data;
  const waiting = a.status === 'booked' || a.status === 'arrived';
  return (
    <>
      <div className={styles.top}>
        <div>
          <h1>{a.patient.name}</h1>
          <p>{ageOn(today, a.patient.dateOfBirth)} years, born {fullDate(a.patient.dateOfBirth)}. Clinic number {data.clinicNumber}</p>
          <p className={ui.muted}>{timeOf(a.startsAt, timeZone)}, {KIND[a.kind].toLowerCase()}, {CHANNEL[a.channel].toLowerCase()}</p>
        </div>
        {waiting && date === today && <button type="button" className={ui.button} onClick={start} disabled={starting}>Start consultation</button>}
        {a.status === 'in_consultation' && <p className={styles.badge}>Consultation in progress</p>}
        {a.status === 'seen' && <p className={styles.badge}>Seen</p>}
      </div>
      {problem && <p className={ui.error} role="alert">{problem}</p>}
      {!data.otherClinicRecordsShown && (
        <Message tone="notice" title="Records from other clinics are not shown"><p>Ask about allergies, medicines and care elsewhere.</p></Message>
      )}
      {a.channel === 'video' && a.status === 'in_consultation' && <VideoCall appointmentId={id} role="clinician" otherName={a.patient.name} />}
      <div className={styles.record}>
        <div className={styles.primary}>
          <section>
            <h2>What the patient wrote</h2>
            {data.privateNote ? <blockquote>{data.privateNote}</blockquote> : <p className={ui.muted}>Nothing was added when this was booked.</p>}
          </section>
          <section>
            <h2>Consultation note</h2>
            {note ? <NoteEditor id={id} note={note} timeZone={timeZone} saveDraftRef={saveDraftRef} onSigned={accept} />
              : <p className={styles.blank}>{a.status === 'seen' ? 'No note was recorded here.' : date === today ? 'You can write here once the consultation starts.' : 'You can start the consultation on the day.'}</p>}
          </section>
        </div>
        <div className={styles.secondary}>
          <section className={styles.allergies}>
            <h2>Allergies</h2>
            {data.allergies.length === 0 && <p>None recorded at this clinic. Ask the patient.</p>}
            {data.allergies.map((x) => <p key={x.substance}><strong>{x.substance}: {x.reaction.toLowerCase()}</strong><span className={ui.muted}>Recorded here, {fullDate(x.recordedOn)}</span></p>)}
          </section>
          <section>
            <h2>Earlier visits here</h2>
            {data.earlierVisits.length === 0 && <p className={ui.muted}>None.</p>}
            {data.earlierVisits.map((v) => <div key={v.on} className={styles.visit}><strong>{fullDate(v.on)}, {v.clinicianName}</strong><p>{v.summary}</p></div>)}
          </section>
        </div>
      </div>
    </>
  );
}
