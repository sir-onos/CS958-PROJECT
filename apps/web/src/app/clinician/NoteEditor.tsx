'use client';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { problemCode, saveDraftNote, signNote, type ClinicalView, type ConsultationNote } from '@/lib/api';
import { dayOf, fullDate } from '@/lib/dates';
import { ui } from '@/ui';
import styles from './clinician.module.css';

const PROBLEMS: Partial<Record<ReturnType<typeof problemCode>, string>> = {
  changed_elsewhere: 'This note was changed in another window. Copy your text, then reload the page.',
  wrong_state: 'This note is already signed. Copy your text, then reload the page.',
};

interface Props {
  id: string; note: ConsultationNote; timeZone: string; onSigned: (view: ClinicalView) => void;
  /** Lets the page save the draft before it shows something else. Gives false if the draft did not save. */
  saveDraftRef: RefObject<(() => Promise<boolean>) | null>;
}

export function NoteEditor({ id, note, timeZone, saveDraftRef, onSigned }: Props) {
  const [text, setText] = useState(note.text);
  const [state, setState] = useState<'saved' | 'unsaved' | 'saving'>('saved');
  const [problem, setProblem] = useState('');
  const version = useRef(note.version);
  const savedText = useRef(note.text);
  // Saves run one after another, because each needs the version that the one before it returned.
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (state === 'saved') return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state]);

  const write = (job: () => Promise<void>) => {
    const run = queue.current.then(job).then(() => true).catch((e) => {
      setState('unsaved');
      setProblem(PROBLEMS[problemCode(e)] ?? 'The note didn\'t save. Please try again.');
      return false;
    });
    queue.current = run;
    return run;
  };

  const save = () => write(async () => {
    if (text === savedText.current) return setState('saved');
    setState('saving');
    const { data } = await saveDraftNote({ path: { appointmentId: id }, body: { text, expectedVersion: version.current } });
    version.current = data.note!.version;
    savedText.current = text;
    setState('saved');
    setProblem('');
  });

  useEffect(() => {
    saveDraftRef.current = note.signedAt ? null : save;
    return () => { saveDraftRef.current = null; };
  });

  if (note.signedAt) {
    return <><p className={styles.signed}>{note.text}</p><p className={ui.muted}>Signed by {note.signedBy}, {fullDate(dayOf(note.signedAt, timeZone))}</p></>;
  }

  const sign = () => {
    if (!text.trim()) return setProblem('Write a note before you sign it.');
    void write(async () => {
      setState('saving');
      const { data } = await signNote({ path: { appointmentId: id }, body: { text, expectedVersion: version.current } });
      savedText.current = text;
      setState('saved');
      onSigned(data);
    });
  };

  return (
    <div className={styles.editor}>
      <textarea aria-label="Consultation note" value={text} maxLength={20_000} onBlur={save}
        onChange={(e) => { setText(e.target.value); setState('unsaved'); setProblem(''); }} />
      <div className={styles.editorActions}>
        <p className={ui.muted} role="status">{state === 'saving' ? 'Saving' : state === 'unsaved' ? 'Not saved yet' : text ? 'Draft saved' : 'Draft'}. The patient can&apos;t see it until you sign.</p>
        <button type="button" className={ui.button} onClick={sign}>Sign note</button>
      </div>
      {problem && <p className={ui.error} role="alert">{problem}</p>}
    </div>
  );
}
