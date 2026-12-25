import { signInAs } from '@/demo/actions';
import { PERSONAS } from '@/demo/personas';
import { demoSignInEnabled } from '@/lib/config';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export default function Start() {
  if (!demoSignInEnabled()) {
    return <main className={styles.page}><h1>Sign-in isn&apos;t set up yet</h1><p>A sign-in provider has not been chosen for this app.</p></main>;
  }
  return (
    <main className={styles.page}>
      <h1>Who do you want to be?</h1>
      <p>This is a demo with made-up people. Book as Amara first, then switch to reception and the GP to follow the appointment.</p>
      <form action={signInAs} className={styles.people}>
        {PERSONAS.map((p) => (
          <button key={p.token} name="token" value={p.token} className={styles.person}>
            <span className={styles.role}>{p.role}</span><strong>{p.name}</strong><span>{p.does}</span>
          </button>
        ))}
      </form>
    </main>
  );
}
