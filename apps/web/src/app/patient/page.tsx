import type { Metadata } from 'next';
import Link from 'next/link';
import { requirePatient } from '@/lib/session';
import { Appointments } from './Appointments';
import styles from './patient.module.css';

export const metadata: Metadata = { title: 'Your appointments' };

export default async function PatientHome() {
  const me = await requirePatient();
  return (
    <main id="main" className={styles.home}>
      <section className={styles.hero}>
        <h1>Hello {me.displayName.split(' ')[0]}</h1>
        <Link href="/patient/book" className={styles.bookLink}>
          Book an appointment
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </section>
      <Appointments today={me.today} />
    </main>
  );
}
