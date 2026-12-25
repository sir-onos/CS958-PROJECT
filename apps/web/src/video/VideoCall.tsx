'use client';
import { useState } from 'react';
import useSWR from 'swr';
import { endCall, getCall, openCall, problemCode, switchCall, type Call } from '@/lib/api';
import { LoadFailed, Message, cx, ui } from '@/ui';
import { Stage } from './Stage';
import styles from './video.module.css';

interface Props {
  appointmentId: string;
  role: 'patient' | 'clinician';
  /** The patient's name, for the clinician. A patient's page takes the clinician's name from the call. */
  otherName?: string;
}

/**
 * The call for one appointment. The clinician starts it, moves it and ends it. The patient's page checks
 * every two seconds and follows, so both are always sent to the same place.
 */
export function VideoCall({ appointmentId, role, otherName }: Props) {
  const [ready, setReady] = useState(false);
  const [again, setAgain] = useState(0);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const { data: call, error, mutate } = useSWR(['call', appointmentId], async ([, id]) => (await getCall({ path: { appointmentId: id } })).data, { refreshInterval: 2000 });

  async function change(send: () => Promise<{ data: Call }>) {
    setBusy(true);
    setProblem('');
    try {
      await mutate((await send()).data, { revalidate: false });
    } catch (e) {
      if (problemCode(e) !== 'changed_elsewhere') setProblem('That didn\'t work. Please try again, or phone instead.');
      await mutate();
    } finally {
      setBusy(false);
    }
  }

  if (error && !call) {
    const code = problemCode(error);
    if (code === 'not_found') return <p>This appointment can&apos;t be found.</p>;
    if (code !== 'unavailable') return <LoadFailed retry={() => mutate()} />;
    return <Message tone="attention" title="Video isn't available right now" alert><p>This page keeps trying. If you can&apos;t wait, use the phone instead.</p></Message>;
  }
  if (!call) return <p role="status">Loading the call</p>;

  const path = { appointmentId };
  const other = otherName ?? call.clinicianName;
  const clinician = role === 'clinician';
  const live = call.status === 'open' && call.route === 'video' && (clinician || ready);
  const move = (to: 'video' | 'phone') => change(() => switchCall({ path, body: { fromAttempt: call.attempt, to } }));

  return (
    <section className={styles.call} aria-label="Video call">
      <p className={ui.muted}>Demonstration only, using made-up data. Don&apos;t talk about real health details.</p>
      {error && <Message tone="attention" title="This page may be out of date" alert><p>Check your connection.</p></Message>}
      {live && <Stage key={`${call.attempt}.${again}`} appointmentId={appointmentId} otherName={other} onLost={() => mutate()} retry={() => setAgain((n) => n + 1)} />}

      {call.status === 'open' && call.route === 'phone' && (clinician
        ? <Message tone="attention" title="Video isn't available. Phone the patient." alert><p><a href={`tel:${call.patientPhone.replaceAll(' ', '')}`}>Call {other} on {call.patientPhone}</a></p></Message>
        : <Message tone="attention" title={`${other} will phone you`} alert><p>Keep your phone near you. They will call {call.patientPhone}. The number may show as withheld.</p></Message>)}

      {clinician && call.status !== 'open' && (
        <div className={styles.controls}>
          <button type="button" className={ui.button} disabled={busy} onClick={() => change(() => openCall({ path }))}>{call.status === 'ended' ? 'Start the call again' : 'Start video call'}</button>
        </div>
      )}
      {clinician && call.status === 'open' && (
        <div className={styles.controls}>
          {call.route === 'video' && call.moreVideoServices && <button type="button" className={ui.text} disabled={busy} onClick={() => move('video')}>Try another video service</button>}
          {call.route === 'video' && <button type="button" className={ui.text} disabled={busy} onClick={() => move('phone')}>Phone instead</button>}
          <button type="button" className={cx(ui.button, ui.dangerSecondary)} disabled={busy} onClick={() => change(() => endCall({ path }))}>End call</button>
        </div>
      )}
      {problem && <p className={ui.error} role="alert">{problem}</p>}

      {!clinician && call.status !== 'ended' && call.route === 'video' && !ready && (
        <>
          <p>{call.status === 'open' ? `${other} has started the call.` : `${other} will let you in when they are ready.`} Your browser will ask to use your camera and microphone.</p>
          <div className={styles.controls}><button type="button" className={ui.button} onClick={() => setReady(true)}>{call.status === 'open' ? 'Join now' : 'I\'m ready'}</button></div>
        </>
      )}
      {!clinician && call.status === 'waiting' && ready && <Message title={`Waiting for ${other}`}><p role="status">Keep this page open. The call starts by itself.</p></Message>}
      {!clinician && call.status === 'ended' && <Message title="The call has ended"><p>If you were cut off, keep this page open. {other} can start the call again.</p></Message>}
      {!clinician && <p className={ui.muted}>Something wrong? Call the clinic on <a href={`tel:${call.clinicPhone.replaceAll(' ', '')}`}>{call.clinicPhone}</a>.</p>}
    </section>
  );
}
