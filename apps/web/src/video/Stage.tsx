'use client';
import { useEffect, useRef, useState } from 'react';
import { joinCall, type CallConnection } from '@/lib/api';
import { Message, cx, ui } from '@/ui';
import type { VideoSession } from './adapter';
import { connect } from './connect';
import styles from './video.module.css';

type State = 'connecting' | 'connected' | 'reconnecting' | 'lost';

/** One connection to one attempt of a call. The parent gives a new `key` to connect again. */
export function Stage({ appointmentId, otherName, onLost, retry }: { appointmentId: string; otherName: string; onLost: () => void; retry: () => void }) {
  const mine = useRef<HTMLVideoElement>(null);
  const theirs = useRef<HTMLVideoElement>(null);
  const session = useRef<VideoSession | null>(null);
  const lost = useRef(onLost);
  const [state, setState] = useState<State>('connecting');
  const [kind, setKind] = useState<CallConnection['kind']>();
  const [other, setOther] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [microphone, setMicrophone] = useState(true);
  const [camera, setCamera] = useState(true);

  useEffect(() => { lost.current = onLost; });
  useEffect(() => {
    let gone = false;
    const move = (next: State) => {
      if (gone) return;
      setState(next);
      if (next === 'lost') lost.current();
    };
    void (async () => {
      try {
        const { data } = await joinCall({ path: { appointmentId } });
        if (gone) return;
        setKind(data.kind);
        const joined = await connect(data, { mine: mine.current!, theirs: theirs.current! }, {
          onState: move, onOther: (present) => { if (!gone) setOther(present); }, onDeviceProblem: () => { if (!gone) setBlocked(true); },
        });
        if (gone) return void joined.leave();
        session.current = joined;
      } catch (error) {
        console.warn('The video call did not connect', error instanceof Error ? error.name : 'refused');
        move('lost');
      }
    })();
    return () => {
      gone = true;
      void session.current?.leave();
      session.current = null;
    };
  }, [appointmentId]);

  async function turn(device: 'microphone' | 'camera') {
    const [on, set] = device === 'microphone' ? [!microphone, setMicrophone] : [!camera, setCamera];
    try {
      await (device === 'microphone' ? session.current?.setMicrophone(on) : session.current?.setCamera(on));
      set(on);
    } catch {
      setBlocked(true);
    }
  }

  return (
    <>
      {kind === 'practice' && <Message tone="notice" title="Practice call"><p>No video service is running, so you are not connected to {otherName}.</p></Message>}
      {blocked && <Message tone="attention" title="Your camera or microphone isn't working" alert><p>Allow both in your browser&apos;s settings for this page, and check that no other app is using them.</p></Message>}
      <div className={styles.stage}>
        {/* Live calls have no captions yet. The phone and in-person options stay available. */}
        <video ref={theirs} className={styles.theirs} autoPlay playsInline aria-label={`Video of ${otherName}`} />
        <video ref={mine} className={cx(styles.mine, !camera && styles.off)} autoPlay playsInline muted aria-label="Your own video" />
        <p className={styles.status} role="status">
          {state === 'connecting' ? 'Connecting' : state === 'reconnecting' ? 'The connection dropped. Trying to reconnect.'
            : state === 'lost' ? 'The video has stopped.' 
              : kind === 'practice' ? 'Practice only' : other ? `Connected to ${otherName}` : `Waiting for ${otherName} to join`}
        </p>
      </div>
      <div className={styles.controls}>
        {state === 'lost' ? <button type="button" className={ui.button} onClick={retry}>Try again</button> : (
          <>
            <button type="button" className={cx(ui.button, ui.secondary)} disabled={state === 'connecting'} onClick={() => turn('microphone')}>{microphone ? 'Mute microphone' : 'Unmute microphone'}</button>
            <button type="button" className={cx(ui.button, ui.secondary)} disabled={state === 'connecting'} onClick={() => turn('camera')}>{camera ? 'Turn camera off' : 'Turn camera on'}</button>
          </>
        )}
      </div>
    </>
  );
}
