'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import {
  bookAppointment, getAvailability, listMyClinics, problemCode, type AppointmentKind, type Channel, type PatientAppointment,
} from '@/lib/api';
import { dayOf, longDay, timeOf } from '@/lib/dates';
import { CHANNEL, KIND } from '@/lib/words';
import { LoadFailed, Message, cx, ui } from '@/ui';
import styles from '../booking.module.css';
import { TimePicker, type PickedTime } from '../TimePicker';

const STEPS = ['safety', 'kind', 'time', 'note', 'check'] as const;
type Step = (typeof STEPS)[number];
const NOTE_LIMIT = 500;

const KINDS: { value: AppointmentKind | 'urgent'; label: string; hint: string }[] = [
  { value: 'new_problem', label: KIND.new_problem, hint: 'Something we have not seen you for' },
  { value: 'follow_up', label: KIND.follow_up, hint: 'Carrying on from an earlier appointment' },
  { value: 'routine', label: KIND.routine, hint: 'A regular check or review' },
  { value: 'urgent', label: 'Something urgent', hint: 'You need help today' },
];

export function Booking() {
  const id = useId();
  const { mutate } = useSWRConfig();
  const heading = useRef<HTMLHeadingElement>(null);
  const [kind, setKind] = useState<AppointmentKind | 'urgent' | null>(null);
  const [channel, setChannel] = useState<Channel | null>(null);
  const [picked, setPicked] = useState<PickedTime | null>(null);
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState('');
  const [taken, setTaken] = useState<PickedTime | null>(null);
  const [sending, setSending] = useState(false);
  const [booked, setBooked] = useState<PatientAppointment | null>(null);
  // One key for each distinct booking, kept across retries, so that a lost reply cannot book twice.
  const attempt = useRef<{ request: string; key: string } | null>(null);

  // The answers stay in memory only: they are health information. The address holds just the step,
  // so that the browser's own Back button works.
  const asked = STEPS.indexOf((useSearchParams().get('step') ?? 'safety') as Step);
  const reachable = !kind || kind === 'urgent' || !channel ? 1 : !picked ? 2 : 4;
  const position = Math.min(Math.max(asked, 0), reachable);
  const step = STEPS[position]!;
  const go = (to: Step) => {
    setProblem('');
    window.history.pushState(null, '', `?step=${to}`);
  };
  const screen = booked ? 'booked' : step;
  const firstScreen = useRef(screen);
  useEffect(() => {
    if (firstScreen.current === screen) return;
    firstScreen.current = '' as typeof screen;
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, [screen]);

  const clinics = useSWR('my-clinics', async () => (await listMyClinics()).data, { revalidateOnFocus: false });
  // The first clinic that takes online bookings. Choosing between several is not designed yet.
  const clinic = clinics.data?.find((c) => c.onlineBooking);
  const times = useSWR(clinic && step === 'time' ? ['availability', clinic.id] : null,
    async ([, clinicId]) => (await getAvailability({ path: { clinicId } })).data);

  const next = () => {
    if (step === 'kind' && !kind) return setProblem('Choose a kind of appointment');
    if (step === 'kind' && !channel) return setProblem('Choose how you would like to be seen');
    if (step === 'time' && !picked) return setProblem('Choose a time');
    go(STEPS[position + 1]!);
  };

  async function book() {
    if (!picked || !kind || kind === 'urgent' || !channel || sending) return;
    const body = { slotId: picked.slotId, kind, channel, ...(note.trim() && { privateNote: note.trim() }) };
    const request = JSON.stringify(body);
    if (attempt.current?.request !== request) attempt.current = { request, key: crypto.randomUUID() };
    setSending(true);
    setProblem('');
    try {
      const { data } = await bookAppointment({ body, headers: { 'Idempotency-Key': attempt.current.key } });
      setBooked(data);
      void mutate('my-appointments');
    } catch (error) {
      if (problemCode(error) === 'slot_taken') {
        setTaken(picked);
        setPicked(null);
        // Fetch the times again, so that the taken one is no longer offered.
        await mutate(['availability', clinic!.id]);
        go('time');
      } else {
        setProblem('We couldn\'t confirm your booking. Please try again. You won\'t be booked twice.');
      }
    } finally {
      setSending(false);
    }
  }

  if (clinics.error && !clinics.data) return <main id="main" className={styles.layout}><LoadFailed retry={() => clinics.mutate()} /></main>;
  if (!clinics.data) return <main id="main" className={styles.layout}><p role="status">Loading</p></main>;
  if (!clinic) return <main id="main" className={styles.layout}><h1>You can&apos;t book online yet</h1><p>None of your clinics take online bookings. Please call your clinic.</p></main>;

  if (booked) {
    return (
      <main id="main" className={styles.layout}>
        <div className={styles.step}>
          <h1 ref={heading} tabIndex={-1}>You&apos;re booked</h1>
          <When date={dayOf(booked.startsAt, booked.timeZone)} time={timeOf(booked.startsAt, booked.timeZone)} channel={booked.channel} clinician={booked.clinicianName} />
          <div>
            <h2>What happens next</h2>
            <p>{{
              video: 'Your appointment is by video. How to join will show with your appointments.',
              phone: 'Your clinician will call the number the clinic has for you. Please keep your phone with you.',
              in_person: `Come to ${booked.clinicName}. Please arrive 5 minutes early.`,
            }[booked.channel]}</p>
          </div>
          <p>If you get worse before then, don&apos;t wait. Call 111, or 999 in an emergency.</p>
          <div className={styles.actions}><Link className={ui.button} href="/patient">See my appointments</Link></div>
        </div>
      </main>
    );
  }

  return (
    <main id="main" className={styles.layout}>
      <div className={styles.progress}>
        <div className={styles.progressTop}>
          {position === 0 ? <Link href="/patient" className={cx(ui.text, styles.back)}>Back</Link> : <button type="button" className={cx(ui.text, styles.back)} onClick={() => go(STEPS[position - 1]!)}>Back</button>}
          <span className={styles.muted}>Step {position + 1} of {STEPS.length}</span>
        </div>
        <progress max={STEPS.length} value={position + 1} aria-label={`Step ${position + 1} of ${STEPS.length}`} />
      </div>

      <div className={styles.step}>
        {step === 'safety' && (
          <>
            <h1 ref={heading} tabIndex={-1}>Do you need help now?</h1>
            <div className={styles.care}>
              <section className={styles.card}>
                <h2>Call 999 if you have</h2>
                <ul>
                  <li>chest pain, or pain spreading to your arm, back, neck or jaw</li>
                  <li>a drooping face, weakness on one side, or trouble speaking</li>
                  <li>severe trouble breathing</li>
                  <li>heavy bleeding that will not stop</li>
                </ul>
              </section>
              <section className={cx(styles.card, styles.urgentCard)}>
                <h2>Call 111 if it can&apos;t wait</h2>
                <p>Use 111 if you need medical help today and it isn&apos;t an emergency.</p>
              </section>
            </div>
          </>
        )}

        {step === 'kind' && (
          <>
            <h1 ref={heading} tabIndex={-1}>What kind of appointment?</h1>
            <fieldset>
              <legend className={styles.legend}>Kind of appointment<small>Reception can see your answer.</small></legend>
              <div className={styles.options}>
                {KINDS.map((k) => (
                  <label key={k.value} className={styles.option}>
                    <input type="radio" name="kind" checked={kind === k.value} onChange={() => { setKind(k.value); setProblem(''); }} />
                    <span><strong>{k.label}</strong><small>{k.hint}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>
            {kind === 'urgent' ? (
              <Message tone="notice" title="Please call us instead" alert>
                <p>An online booking may be too long to wait. If the clinic is closed, call 111.</p>
              </Message>
            ) : (
              <fieldset>
                <legend className={styles.legend}>How would you like to be seen?</legend>
                <div className={cx(styles.options, styles.three)}>
                  {(Object.keys(CHANNEL) as Channel[]).map((c) => (
                    <label key={c} className={styles.option}>
                      <input type="radio" name="channel" checked={channel === c} onChange={() => { setChannel(c); setProblem(''); }} />
                      <strong>{CHANNEL[c]}</strong>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </>
        )}

        {step === 'time' && (
          <>
            <h1 ref={heading} tabIndex={-1}>Choose a time</h1>
            {taken && (
              <Message tone="attention" title="That time has just been taken" alert>
                <p>Someone else booked {timeOf(taken.startsAt, taken.timeZone)} with {taken.clinicianName}. Your answers are saved. Please choose another time.</p>
              </Message>
            )}
            {times.error && !times.data && <LoadFailed retry={() => times.mutate()} />}
            {!times.data && !times.error && <p role="status">Loading times</p>}
            {times.data && <TimePicker availability={times.data} picked={picked} onPick={(t) => { setPicked(t); setTaken(null); setProblem(''); }} />}
          </>
        )}

        {step === 'note' && (
          <>
            <h1 ref={heading} tabIndex={-1}>Tell your clinician more</h1>
            <p>You can skip this. Only clinicians looking after you can read it. Reception can&apos;t.</p>
            <div className={styles.note}>
              <label htmlFor={`${id}-note`}>What would you like to talk about?</label>
              <textarea id={`${id}-note`} value={note} maxLength={NOTE_LIMIT} aria-describedby={`${id}-left`} onChange={(e) => setNote(e.target.value)} />
              <span id={`${id}-left`} className={cx(ui.small, ui.muted)}>{NOTE_LIMIT - note.length} characters left</span>
            </div>
            <Message tone="notice" title="Don't use this for anything urgent">
              <p>It may not be read until your appointment. If you get worse, call 111, or 999 in an emergency.</p>
            </Message>
          </>
        )}

        {step === 'check' && picked && kind && kind !== 'urgent' && channel && (
          <>
            <h1 ref={heading} tabIndex={-1}>Check and book</h1>
            <When date={picked.date} time={timeOf(picked.startsAt, picked.timeZone)} channel={channel} clinician={picked.clinicianName} />
            <dl className={styles.rows}>
              <Row label="Kind of appointment" seen="Reception can see this" change={() => go('kind')}>{KIND[kind]}, {CHANNEL[channel].toLowerCase()}</Row>
              <Row label="Time" change={() => go('time')}>{longDay(picked.date)}, {timeOf(picked.startsAt, picked.timeZone)}</Row>
              <Row label="Your note" seen="Only clinicians looking after you can see this" change={() => go('note')}>{note.trim() || 'No note added'}</Row>
            </dl>
          </>
        )}

        <div className={styles.actions}>
          {problem && <p className={ui.error} role="alert">{problem}</p>}
          {step === 'kind' && kind === 'urgent'
            ? <a className={ui.button} href={`tel:${clinic.phone.replaceAll(' ', '')}`}>Call the clinic: {clinic.phone}</a>
            : step === 'check'
              ? <button type="button" className={ui.button} onClick={book} disabled={sending}>{sending ? 'Booking' : 'Book appointment'}</button>
              : <button type="button" className={ui.button} onClick={next}>
                  {step === 'safety' ? 'None of these, continue' : step === 'note' && !note.trim() ? 'Skip this' : 'Continue'}
                </button>}
        </div>
      </div>

      <aside className={styles.summary} aria-label="Your booking so far">
        <h2>Your booking</h2>
        <dl>
          <div><dt>Clinic</dt><dd>{clinic.name}</dd></div>
          <div><dt>Kind</dt><dd>{kind && kind !== 'urgent' ? KIND[kind] : 'Not chosen yet'}</dd></div>
          <div><dt>How</dt><dd>{channel ? CHANNEL[channel] : 'Not chosen yet'}</dd></div>
          <div><dt>When</dt><dd>{picked ? `${longDay(picked.date)}, ${timeOf(picked.startsAt, picked.timeZone)} with ${picked.clinicianName}` : 'Not chosen yet'}</dd></div>
        </dl>
      </aside>
    </main>
  );
}

function When({ date, time, channel, clinician }: { date: string; time: string; channel: Channel; clinician: string }) {
  return <p className={styles.when}>{longDay(date)}<strong>{time}</strong>{CHANNEL[channel]} with {clinician}</p>;
}

function Row({ label, seen, change, children }: { label: string; seen?: string; change: () => void; children: React.ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd><span>{children}{seen && <small>{seen}</small>}</span><button type="button" className={ui.text} onClick={change} aria-label={`Change ${label.toLowerCase()}`}>Change</button></dd>
    </div>
  );
}
